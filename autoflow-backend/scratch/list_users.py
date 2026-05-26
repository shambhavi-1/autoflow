from sqlalchemy import create_all, select
from app.db.database import engine, SessionLocal
from app.db.models import User

def list_users():
    db = SessionLocal()
    users = db.scalars(select(User)).all()
    for u in users:
        print(f"Email: {u.email}, Role: {u.role}")
    db.close()

if __name__ == "__main__":
    list_users()
