import re
import json

def extract_recipe(text: str) -> tuple[dict | None, str | None]:
    """
    Extracts a JSON recipe from a string that starts with READY:
    Returns (recipe_dict, error_message)
    """
    try:
        match = re.search(r"READY:\s*({.*})", text, re.DOTALL)
        if not match:
            return None, "Could not find READY: JSON in response"
        
        recipe_json = match.group(1)
        return json.loads(recipe_json), None
    except json.JSONDecodeError as e:
        return None, f"Invalid JSON format: {str(e)}"
    except Exception as e:
        return None, str(e)
