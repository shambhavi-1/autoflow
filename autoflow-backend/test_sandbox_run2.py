import os
import sys
import json
from pathlib import Path
from app.db.schemas import _map_recipe_to_params
from app.sandbox.runner import sandbox_test

recipe = {
    "name": "Student Attendance Alert",
    "steps": [
        {"read_csv": {"file": "attendance_sample.csv"}},
        {"filter_by_value_below": {"column": "attendance_percent", "threshold": 75}},
        {"send_email": {"to": "parent_email", "subject": "Low Attendance Alert", "body": "Your child's attendance has dropped below 75%. Please take necessary actions."}}
    ],
    "schedule": {"day": "Thursday", "time": "08:30"}
}

# we need a dummy file path
sheet_path = r"D:\college-s\New project\autoflow-backend\uploads\27bdccea-3cf2-4ba9-84dd-07021458f81b\996aa373-89b1-44dd-abb9-75380b6fa0a6-attendance_sample.csv"
recipe["sheet_path"] = sheet_path

params = _map_recipe_to_params(recipe)
print(params)

result = sandbox_test(params, params.template)
print("PASSED:", result.passed)
if not result.passed:
    print("STDOUT:", result.stdout)
    print("STDERR:", result.stderr)
