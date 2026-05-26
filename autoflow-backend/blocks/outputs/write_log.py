import pandas as pd

def execute(context: any = None) -> dict:
    """
    Final block that summarizes the execution.
    If context is a DataFrame, it returns the count of processed rows.
    If context is already a result dict, it passes it through.
    """
    if isinstance(context, pd.DataFrame):
        return {
            "processed_rows": len(context),
            "status": "success"
        }
    
    return context if context is not None else {"status": "completed"}
