import pandas as pd

def execute(column: str, value: str, match_type: str = "exact", context: pd.DataFrame = None) -> pd.DataFrame:
    """
    Filters the DataFrame by matching a column against a value.
    match_type can be 'exact', 'contains', or 'starts_with'.
    """
    if context is None:
        raise ValueError("Filter block received no data")
    
    if column not in context.columns:
        raise ValueError(f"Column '{column}' not found")

    target_val = str(value).lower()
    
    if match_type == "exact":
        mask = context[column].astype(str).str.lower() == target_val
    elif match_type == "contains":
        mask = context[column].astype(str).str.lower().str.contains(target_val, na=False)
    elif match_type == "starts_with":
        mask = context[column].astype(str).str.lower().str.startswith(target_val, na=False)
    else:
        raise ValueError(f"Unknown match_type: {match_type}")

    return context[mask].copy()
