from sqlalchemy import select
from app.db.database import SessionLocal, init_db
from app.db.models import User
from app.auth.jwt_utils import hash_password

def fix_admin(email: str, new_password: str):
    normalized_email = email.strip().lower()
    init_db()
    db = SessionLocal()
    try:
        user = db.scalar(select(User).where(User.email == normalized_email))
        if user is None:
            print(f"User '{normalized_email}' not found.")
            return

        print(f"User found: {user.email}")
        print(f"Current role: {user.role}")
        
        # Reset password
        user.hashed_password = hash_password(new_password)
        # Ensure role is admin
        user.role = "admin"
        
        db.commit()
        print(f"SUCCESS: Password reset for {user.email} and role set to 'admin'.")
        print(f"You can now login with:")
        print(f"Email: {user.email}")
        print(f"Password: {new_password}")
        
    finally:
        db.close()

if __name__ == "__main__":
    fix_admin("admin@gmail.com", "Admin@123")
