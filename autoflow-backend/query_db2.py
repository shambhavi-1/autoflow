import os
import json
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.core.config import settings

engine = create_engine(settings.database_url)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

db = SessionLocal()
from app.db.models import Conversation
conv = db.query(Conversation).filter(Conversation.automation_id == "ac9b2c0a-3961-4bd7-bee0-0be2c118b90d").first()
if conv:
    print("CONV ID:", conv.id)
    print("MESSAGES:", json.dumps(conv.messages, indent=2))
else:
    print("Conversation not found!")
db.close()
