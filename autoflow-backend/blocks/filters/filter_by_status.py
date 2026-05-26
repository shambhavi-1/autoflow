import pandas as pd

def execute(status_column: str, exclude_value: str, context: pd.DataFrame = None) -> pd.DataFrame:
    """
    Excludes rows where status_column equals exclude_value.
    """
    if context is None:
        raise ValueError("Filter block received no data")
    
    if status_column not in context.columns:
        raise ValueError(f"Column '{status_column}' not found")

    target = str(exclude_value).lower()
    mask = context[status_column].astype(str).str.lower() != target
    
    return context[mask].copy()
