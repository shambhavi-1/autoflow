from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_db_session
from app.db.models import Credential, User
from app.db.schemas import CredentialCreate, CredentialRead, CredentialUpdate
from app.security.encryption import encrypt_credential

router = APIRouter(prefix="/api/credentials", tags=["credentials"])


@router.post("", response_model=CredentialRead, status_code=status.HTTP_201_CREATED)
def create_credential(
    payload: CredentialCreate,
    db: Session = Depends(get_db_session),
    current_user: User = Depends(get_current_user),
) -> Credential:
    existing = db.scalar(
        select(Credential).where(
            Credential.user_id == current_user.id,
            Credential.service == payload.service,
            Credential.key_name == payload.key_name,
        )
    )
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Credential already exists for this service and key.",
        )

    credential = Credential(
        user_id=current_user.id,
        service=payload.service,
        key_name=payload.key_name,
        encrypted_value=encrypt_credential(payload.value),
    )
    db.add(credential)
    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Credential already exists for this service and key.",
        ) from exc
    db.refresh(credential)
    return credential


@router.get("", response_model=list[CredentialRead])
def list_credentials(
    db: Session = Depends(get_db_session),
    current_user: User = Depends(get_current_user),
) -> list[Credential]:
    return db.scalars(
        select(Credential)
        .where(Credential.user_id == current_user.id)
        .order_by(Credential.service.asc(), Credential.key_name.asc())
    ).all()


@router.put("/{credential_id}", response_model=CredentialRead)
def update_credential(
    credential_id: str,
    payload: CredentialUpdate,
    db: Session = Depends(get_db_session),
    current_user: User = Depends(get_current_user),
) -> Credential:
    credential = _get_user_credential(db, current_user.id, credential_id)
    credential.encrypted_value = encrypt_credential(payload.value)
    db.commit()
    db.refresh(credential)
    return credential


@router.delete("/{credential_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_credential(
    credential_id: str,
    db: Session = Depends(get_db_session),
    current_user: User = Depends(get_current_user),
) -> Response:
    credential = _get_user_credential(db, current_user.id, credential_id)
    db.delete(credential)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


def _get_user_credential(db: Session, user_id: str, credential_id: str) -> Credential:
    credential = db.scalar(
        select(Credential).where(
            Credential.id == credential_id,
            Credential.user_id == user_id,
        )
    )
    if credential is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Credential not found.")
    return credential
