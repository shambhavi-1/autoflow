import pandas as pd
import os

def execute(path: str, context: any = None) -> pd.DataFrame:
    """
    Reads data from a CSV file into a pandas DataFrame.
    """
    if not path:
        raise ValueError("No path provided for read_csv block")
    
    if not os.path.exists(path):
        # Check if it's a relative path in the uploads directory
        # (Though runner.py should have resolved this already)
        raise FileNotFoundError(f"CSV file not found: {path}")

    df = pd.read_csv(path)
    
    # Basic cleanup: remove empty columns if any, or normalize headers
    df.columns = [c.strip() for c in df.columns]
    
    return df
