import pandas as pd
from app.services.telegram import send_text_message

def execute(
    chat_id_column: str,
    message_template: str,
    context: pd.DataFrame,
    bot_token: str = None,
    dry_run: bool = False
) -> dict:
    """
    Sends a Telegram message to each recipient in the DataFrame.
    """
    if context is None or context.empty:
        return []

    if chat_id_column not in context.columns:
        raise ValueError(f"Chat ID column '{chat_id_column}' not found")

    results = []
    
    for _, row in context.iterrows():
        try:
            chat_id = str(row[chat_id_column]).strip()
            if not chat_id:
                results.append({"to": "invalid", "status": "error"})
                continue

            # Replace {{column}}, {column}, and [column] placeholders in template
            body = message_template
            for col in context.columns:
                val = str(row[col])
                body = body.replace(f"{{{{{col}}}}}", val)
                body = body.replace(f"{{{col}}}", val)
                body = body.replace(f"[{col}]", val)

            if dry_run:
                results.append({"to": chat_id, "status": "would_send", "message": body})
                continue

            send_text_message(
                chat_id=chat_id,
                text=body,
                bot_token=bot_token
            )
            results.append({"to": chat_id, "status": "sent", "message": body})
        except Exception as e:
            results.append({"to": chat_id, "status": "error", "error": str(e)})

    return results
