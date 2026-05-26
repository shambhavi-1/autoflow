import json
from app.db.schemas import validate_automation_params, ScheduleConfig

try:
    print(ScheduleConfig.model_validate({"hour": "08:30"}))
except Exception as e:
    print(repr(e))
