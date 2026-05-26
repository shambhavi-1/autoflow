import sys
import os

# Add the project root to sys.path
sys.path.append(os.getcwd())

try:
    from app.db.schemas import TemplateCreate
    print(f"Successfully imported TemplateCreate: {TemplateCreate}")
    
    from app.api.admin import create_template
    print(f"Successfully imported create_template: {create_template}")
    
    import pydantic
    print(f"Pydantic version: {pydantic.__version__}")
except Exception as e:
    import traceback
    traceback.print_exc()
