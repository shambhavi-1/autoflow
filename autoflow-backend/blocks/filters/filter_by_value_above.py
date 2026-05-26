import pandas as pd

def execute(column: str, threshold: float, context: pd.DataFrame = None) -> pd.DataFrame:
    """
    Filters the DataFrame to keep only rows where the column value is ABOVE the threshold.
    """
    if context is None:
        raise ValueError("Filter block received no data")
    
    if column not in context.columns:
        raise ValueError(f"Column '{column}' not found")

    # Ensure numeric
    context[column] = pd.to_numeric(context[column], errors='coerce')
    
    filtered_df = context[context[column] > float(threshold)].copy()
    
    return filtered_df
