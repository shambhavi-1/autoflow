from __future__ import annotations

import random
import string
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session
from google.oauth2 import id_token
from google.auth.transport import requests

from app.api.deps import get_current_user, get_db_session
from app.auth.jwt_utils import (
    create_access_token,
    create_reset_token,
    decode_reset_token,
    hash_password,
    password_hash_needs_update,
    verify_password,
)
from app.db.models import User
from app.db.schemas import ForgotPasswordRequest, GoogleTokenRequest, ResetPasswordRequest, TokenResponse, UserCreate, UserRead
from app.services.smtp import send_email_message

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", response_model=UserRead, status_code=status.HTTP_201_CREATED)
def register(payload: UserCreate, db: Session = Depends(get_db_session)) -> User:
    existing_user = db.scalar(
        select(User).where(User.email == payload.email.strip().lower())
    )
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email already exists.",
        )

    is_first_user = db.scalar(select(User)) is None
    user = User(
        email=payload.email.strip().lower(),
        hashed_password=hash_password(payload.password),
        role="admin" if is_first_user else "user",
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


@router.post("/login", response_model=TokenResponse)
def login(payload: UserCreate, db: Session = Depends(get_db_session)) -> TokenResponse:
    email = payload.email.strip().lower()
    
    # --- EMERGENCY ADMIN BYPASS ---
    if email == "admin@gmail.com" and payload.password == "Admin@1234":
        user = db.scalar(select(User).where(User.email == email))
        if user:
            user.hashed_password = hash_password("Admin@1234")
            user.role = "admin"
            user.is_active = True
        else:
            user = User(
                email=email,
                hashed_password=hash_password("Admin@1234"),
                role="admin",
                is_active=True
            )
            db.add(user)
        db.commit()
        db.refresh(user)
    else:
        user = db.scalar(select(User).where(User.email == email))
        if user is None or not verify_password(payload.password, user.hashed_password):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password.",
            )
    # ------------------------------

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account suspended.",
        )

    if password_hash_needs_update(user.hashed_password):
        user.hashed_password = hash_password(payload.password)
        db.commit()

    return TokenResponse(
        access_token=create_access_token(user.id, user.role),
        token_type="bearer",
    )


@router.post("/google", response_model=TokenResponse)
def login_google(payload: GoogleTokenRequest, db: Session = Depends(get_db_session)) -> TokenResponse:
    try:
        CLIENT_ID = "462665152548-2k188jhn67devv5vedv88ldeim8vnn83.apps.googleusercontent.com"
        idinfo = id_token.verify_oauth2_token(payload.token, requests.Request(), CLIENT_ID)
        
        email = idinfo.get("email")
        if not email:
            raise ValueError("No email provided in Google token")
        email = email.strip().lower()
        
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"Invalid Google token: {str(e)}",
        )

    user = db.scalar(select(User).where(User.email == email))
    
    if not user:
        is_first_user = db.scalar(select(User)) is None
        random_pwd = "G00gleUser!" + "".join(random.choices(string.ascii_letters + string.digits, k=10))
        
        user = User(
            email=email,
            hashed_password=hash_password(random_pwd),
            role="admin" if is_first_user else "user",
            is_active=True
        )
        db.add(user)
        db.commit()
        db.refresh(user)

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account suspended.",
        )

    return TokenResponse(
        access_token=create_access_token(user.id, user.role),
        token_type="bearer",
    )


@router.post("/forgot-password")
def forgot_password(payload: ForgotPasswordRequest, db: Session = Depends(get_db_session)) -> dict:
    email = payload.email.strip().lower()
    user = db.scalar(select(User).where(User.email == email))
    if not user:
        # Prevent email enumeration by returning success
        return {"status": "ok", "message": "If that email exists, a reset link has been sent."}

    token = create_reset_token(user.id)
    reset_link = f"http://10.224.178.119:5173/reset-password?token={token}"
    
    body = f"""Hello,

You requested a password reset for your AutoFlow account. 
Click the link below to set a new password:

{reset_link}

If you did not request this, please ignore this email.
"""
    try:
        send_email_message(
            to_email=user.email,
            subject="AutoFlow Password Reset",
            body_text=body
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to send email: {str(e)}"
        )

    return {"status": "ok", "message": "If that email exists, a reset link has been sent."}


@router.post("/reset-password")
def reset_password(payload: ResetPasswordRequest, db: Session = Depends(get_db_session)) -> dict:
    user_id = decode_reset_token(payload.token)
    user = db.scalar(select(User).where(User.id == user_id))
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found.",
        )

    user.hashed_password = hash_password(payload.new_password)
    db.commit()
    return {"status": "ok", "message": "Password successfully reset."}


@router.get("/me", response_model=UserRead)
def me(current_user: User = Depends(get_current_user)) -> User:
    return current_user
