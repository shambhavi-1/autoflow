import pandas as pd
import re
from app.services.smtp import send_email_message

def execute(
    recipient_email_column: str,
    subject: str,
    message_template: str,
    context: pd.DataFrame,
    smtp_host: str = None,
    smtp_port: int = None,
    smtp_user: str = None,
    smtp_pass: str = None,
    sender_email: str = None,
    dry_run: bool = False
) -> dict:
    """
    Sends an email to each recipient in the DataFrame using a message template.
    """
    if context is None or context.empty:
        return []

    if recipient_email_column not in context.columns:
        raise ValueError(f"Recipient column '{recipient_email_column}' not found")

    results = []
    
    for _, row in context.iterrows():
        try:
            recipient = str(row[recipient_email_column]).strip()
            if not recipient or "@" not in recipient:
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
                results.append({"to": recipient, "status": "would_send", "message": body})
                continue

            send_email_message(
                to_email=recipient,
                subject=subject,
                body_text=body,
                smtp_host=smtp_host,
                smtp_port=smtp_port,
                smtp_username=smtp_user,
                smtp_password=smtp_pass,
                smtp_from_email=sender_email
            )
            results.append({"to": recipient, "status": "sent", "message": body})
        except Exception as e:
            results.append({"to": recipient, "status": "error", "error": str(e)})

    return results
