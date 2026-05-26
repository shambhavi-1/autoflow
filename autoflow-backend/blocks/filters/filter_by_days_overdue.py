import pandas as pd
from datetime import datetime

def execute(date_column: str, days: int, context: pd.DataFrame) -> pd.DataFrame:
    """
    Filters rows where the value in date_column is older than 'days' days.
    """
    if context is None:
        raise ValueError("Filter block received no data")
    
    if date_column not in context.columns:
        raise ValueError(f"Column '{date_column}' not found")

    # Convert to datetime
    context[date_column] = pd.to_datetime(context[date_column], errors='coerce')
    
    today = datetime.now().date()
    
    def is_overdue(val):
        if pd.isna(val):
            return False
        diff = (today - val.date()).days
        return diff >= days

    filtered_df = context[context[date_column].apply(is_overdue)].copy()
    
    return filtered_df
