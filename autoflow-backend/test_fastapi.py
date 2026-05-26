import json
from fastapi.testclient import TestClient
from main import app
from app.db.database import SessionLocal
from app.db.models import User, Conversation
from uuid import uuid4

client = TestClient(app)

db = SessionLocal()
user = db.query(User).first()
if not user:
    user = User(id=str(uuid4()), email='test@gmail.com', hashed_password='foo', is_active=True, role='admin')
    db.add(user)
    db.commit()

conv = Conversation(id=str(uuid4()), user_id=user.id, file_path='dummy.csv')
db.add(conv)
db.commit()

from app.auth.jwt_utils import create_access_token
token = create_access_token(user.id, user.role)

recipe_json = '{"name": "Student Attendance Alert", "steps": [{"block": "read_csv", "params": {"file": "student_attendance.csv"}}, {"block": "filter_by_value_below", "params": {"column": "attendance_pct", "threshold": 75}}, {"block": "send_email", "params": {"to": "parent_email", "subject": "Low Attendance Alert", "body": "Student {{student_name}} has low attendance: {{attendance_pct}}%"}}], "schedule": {"frequency": "weekly", "day": "Thursday", "time": "23:50"}}'

res = client.post(
    '/api/chat/deploy',
    headers={'Authorization': f'Bearer {token}'},
    data={'conversation_id': conv.id, 'recipe_json': recipe_json}
)
print('STATUS CODE:', res.status_code)
print('RESPONSE:', res.text)
