import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.core.config import settings

engine = create_engine(settings.database_url)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

db = SessionLocal()
from app.db.models import Job
job = db.query(Job).filter(Job.id == "ac9b2c0a-3961-4bd7-bee0-0be2c118b90d").first()
if job:
    import json
    print("TEMPLATE:", job.template)
    print("PARAMETERS:", json.dumps(job.parameters_json, indent=2))
else:
    print("Automation not found!")
db.close()
