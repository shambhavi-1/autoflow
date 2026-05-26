import json
from pydantic import ValidationError
from app.db.schemas import validate_automation_params
recipe_json = '{"name": "Student Attendance Alert", "steps": [{"block": "read_csv", "params": {"file": "student_attendance.csv"}}, {"block": "filter_by_value_below", "params": {"column": "attendance_pct", "threshold": 75}}, {"block": "send_email", "params": {"to": "parent_email", "subject": "Low Attendance Alert", "body": "Student {{student_name}} has low attendance: {{attendance_pct}}%"}}], "schedule": {"frequency": "weekly", "day": "Thursday", "time": "23:50"}}'
try:
    recipe = json.loads(recipe_json)
    recipe['sheet_path'] = 'test.csv'
    validated = validate_automation_params(recipe)
    print("Success:", validated)
except (json.JSONDecodeError, ValidationError, ValueError) as exc:
    print('Caught expected exception:', type(exc))
except Exception as exc:
    print('Caught UNHANDLED exception:', type(exc))
    import traceback
    traceback.print_exc()
