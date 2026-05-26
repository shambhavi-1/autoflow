from __future__ import annotations

from datetime import UTC, datetime, timedelta

import bcrypt as bcrypt_lib
import jwt
from fastapi import HTTPException, status
from passlib.context import CryptContext
from pydantic import BaseModel

from app.core.config import settings

pwd_context = CryptContext(schemes=["pbkdf2_sha256", "bcrypt"], deprecated="auto")


class TokenPayload(BaseModel):
    sub: str
    role: str
    exp: int


def hash_password(password: str) -> str:
    return pwd_context.hash(password)


def verify_password(password: str, hashed_password: str) -> bool:
    if hashed_password.startswith("$2"):
        try:
            return bcrypt_lib.checkpw(password.encode("utf-8"), hashed_password.encode("utf-8"))
        except ValueError:
            return False

    try:
        return pwd_context.verify(password, hashed_password)
    except ValueError:
        # Older bcrypt hashes can raise on passwords longer than 72 bytes.
        # Treat that as a normal auth miss instead of a server error.
        return False


def password_hash_needs_update(hashed_password: str) -> bool:
    if hashed_password.startswith("$2"):
        return True
    return pwd_context.needs_update(hashed_password)


def create_access_token(subject: str, role: str) -> str:
    expires_at = datetime.now(UTC) + timedelta(hours=settings.jwt_expire_hours)
    payload = {
        "sub": subject,
        "role": role,
        "exp": expires_at,
    }
    return jwt.encode(payload, settings.jwt_secret, algorithm=settings.jwt_algorithm)


def decode_access_token(token: str) -> TokenPayload:
    try:
        payload = jwt.decode(
            token,
            settings.jwt_secret,
            algorithms=[settings.jwt_algorithm],
        )
    except jwt.PyJWTError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token is invalid or expired.",
        ) from exc
    return TokenPayload.model_validate(payload)

def create_reset_token(subject: str) -> str:
    expires_at = datetime.now(UTC) + timedelta(minutes=15)
    payload = {
        "sub": subject,
        "type": "reset",
        "exp": expires_at,
    }
    return jwt.encode(payload, settings.jwt_secret, algorithm=settings.jwt_algorithm)

def decode_reset_token(token: str) -> str:
    try:
        payload = jwt.decode(
            token,
            settings.jwt_secret,
            algorithms=[settings.jwt_algorithm],
        )
        if payload.get("type") != "reset":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid token type.",
            )
        return payload.get("sub", "")
    except jwt.PyJWTError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Reset token is invalid or expired.",
        ) from exc
