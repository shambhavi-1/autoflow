import pandas as pd
import re

def execute(url: str, **kwargs) -> pd.DataFrame:
    """
    Reads data from a public or semi-public Google Sheets URL.
    Converts the standard sharing URL to a CSV export URL.
    """
    if not url:
        raise ValueError("Google Sheet URL is required")

    # Convert sharing URL to export URL
    # Format: https://docs.google.com/spreadsheets/d/ID/edit -> https://docs.google.com/spreadsheets/d/ID/export?format=csv
    match = re.search(r"/spreadsheets/d/([a-zA-Z0-9-_]+)", url)
    if not match:
        raise ValueError("Invalid Google Sheets URL format")
    
    sheet_id = match.group(1)
    export_url = f"https://docs.google.com/spreadsheets/d/{sheet_id}/export?format=csv"
    
    try:
        import httpx
        import io
        
        # Use httpx with a strict timeout so it doesn't hang the server
        with httpx.Client(timeout=10.0, follow_redirects=True) as client:
            response = client.get(export_url)
            response.raise_for_status()
            
        csv_data = io.StringIO(response.text)
        df = pd.read_csv(csv_data)
        return df
    except Exception as e:
        raise RuntimeError(f"Failed to read Google Sheet: {e}")
