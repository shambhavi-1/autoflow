import sys
import os
from pathlib import Path

# Add the root directory to sys.path
root_dir = Path(__file__).resolve().parent
sys.path.append(str(root_dir))

from app.db.schemas import validate_automation_params, Recipe

def test_recipe_validation():
    payload = {
        "name": "Test Recipe",
        "steps": [
            {"block": "read_csv", "params": {"file_path": "test.csv"}},
            {"block": "write_log", "params": {"message": "done"}}
        ],
        "schedule": {"hour": 10}
    }
    
    try:
        validated = validate_automation_params(payload)
        print(f"Validation successful: {type(validated)}")
        assert isinstance(validated, Recipe)
        print("Test Passed!")
    except Exception as e:
        print(f"Validation failed: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    test_recipe_validation()
