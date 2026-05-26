from __future__ import annotations

import argparse

from sqlalchemy import select

from app.db.database import SessionLocal, init_db
from app.db.models import User


def promote_user(email: str) -> str:
    normalized_email = email.strip().lower()
    init_db()
    db = SessionLocal()
    try:
        user = db.scalar(select(User).where(User.email == normalized_email))
        if user is None:
            raise ValueError(f"User '{normalized_email}' was not found.")

        user.role = "admin"
        db.commit()
        return user.email
    finally:
        db.close()


def main() -> None:
    parser = argparse.ArgumentParser(description="Promote an AutoFlow user to admin.")
    parser.add_argument("email", help="Email address of the user to promote.")
    args = parser.parse_args()

    promoted_email = promote_user(args.email)
    print(f"Promoted {promoted_email} to admin.")


if __name__ == "__main__":
    main()
