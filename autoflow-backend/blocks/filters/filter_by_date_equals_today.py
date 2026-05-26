import pandas as pd
from datetime import datetime

def execute(date_column: str, ignore_year: bool = False, context: pd.DataFrame = None) -> pd.DataFrame:
    """
    Filters rows where the date_column matches today's date.
    If ignore_year is True, only the month and day are compared (useful for birthdays/anniversaries).
    """
    if context is None:
        raise ValueError("Filter block received no data")
    
    if date_column not in context.columns:
        raise ValueError(f"Column '{date_column}' not found")

    # Convert to datetime
    context[date_column] = pd.to_datetime(context[date_column], errors='coerce')
    
    today = datetime.now().date()
    
    if ignore_year:
        # For birthdays and anniversaries, we only care about month and day matching
        mask = (context[date_column].dt.month == today.month) & (context[date_column].dt.day == today.day)
    else:
        # Exact match including year
        mask = context[date_column].dt.date == today
        
    return context[mask].copy()
