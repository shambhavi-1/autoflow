import json
from app.db.schemas import validate_automation_params

recipe_json = {"name": "Student Attendance Alert", "steps": [{"block": "read_csv", "params": {"file": "attendance_sample.csv"}}, {"block": "filter_by_value_below", "params": {"column": "attendance_percent", "threshold": 75}}, {"block": "send_email", "params": {"to": "parent_email", "subject": "Low Attendance Alert", "body": "Your child's attendance has dropped below 75%. Please take necessary actions."}}], "schedule": {"day": "Thursday", "time": "08:30"}}

recipe_json["sheet_path"] = "attendance_sample.csv"

print("testing...")
try:
    validated = validate_automation_params(recipe_json)
    print("SUCCESS", validated)
except Exception as e:
    import traceback
    traceback.print_exc()
