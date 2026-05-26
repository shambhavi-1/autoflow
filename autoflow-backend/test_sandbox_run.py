import asyncio
import json
from app.db.schemas import _map_recipe_to_params
from app.templates.registry import execute_template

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

# add sheet_path
recipe["sheet_path"] = sheet_path

params = _map_recipe_to_params(recipe)

try:
    # Fix the manual call to match how the actual app uses it.
    # execute_template accepts 'params' as the first positional argument.
    result = execute_template(
        params,
        data_path=params.sheet_path,
        sandbox_mode=True
    )
    print("SUCCESS:", result)
except Exception as e:
    import traceback
    traceback.print_exc()
