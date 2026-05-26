import pandas as pd

def execute(column: str, threshold: float, context: pd.DataFrame) -> pd.DataFrame:
    """
    Filters the input DataFrame to keep only rows where the numeric column is below the threshold.
    """
    if context is None:
        raise ValueError("Filter block received no data (context is None)")
    
    # Smart column resolution
    target_col = column
    if column not in context.columns:
        # Try normalized matching
        def normalize(s):
            return s.lower().replace("_", "").replace(" ", "").replace("pct", "percent")
        
        target_norm = normalize(column)
        for c in context.columns:
            if normalize(c) == target_norm:
                target_col = c
                break
    
    if target_col not in context.columns:
        raise ValueError(f"Column '{column}' not found in data. Available columns: {list(context.columns)}")
    
    column = target_col

    # Convert column to numeric, forcing errors to NaN
    context[column] = pd.to_numeric(context[column], errors='coerce')
    
    # Drop rows where conversion failed (optional, but safer)
    filtered_df = context[context[column] < threshold].copy()
    
    return filtered_df
