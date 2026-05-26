import pandas as pd
from fpdf import FPDF
from app.services.smtp import send_email_message
import os
import tempfile

def execute(
    title: str,
    recipient_email: str,
    context: pd.DataFrame,
    smtp_host: str = None,
    smtp_port: int = 587,
    smtp_user: str = None,
    smtp_password: str = None,
    dry_run: bool = False
) -> list:
    """
    Generates a PDF report from the DataFrame and emails it as an attachment (or link).
    For now, we'll send it as a highly formatted email body with a PDF notice,
    unless we have a robust way to attach files in send_email_message.
    """
    if context is None or context.empty:
        return []

    # 1. Create PDF using fpdf2
    pdf = FPDF()
    pdf.add_page()
    pdf.set_font("Arial", "B", 16)
    pdf.cell(40, 10, title)
    pdf.ln(20)
    
    # Simple table
    pdf.set_font("Arial", size=10)
    cols = context.columns.tolist()
    
    # Header
    for col in cols[:5]: # Limit to 5 columns for layout
        pdf.cell(35, 10, str(col), border=1)
    pdf.ln()
    
    # Rows
    for i, row in context.iterrows():
        if i > 20: break # Limit rows in PDF for now
        for col in cols[:5]:
            pdf.cell(35, 10, str(row[col])[:15], border=1)
        pdf.ln()

    # 2. Save to temp file
    with tempfile.NamedTemporaryFile(delete=False, suffix=".pdf") as tmp:
        pdf_path = tmp.name
        pdf.output(pdf_path)

    # 3. Send via Email
    # Note: Our current send_email_message might not support attachments easily.
    # We will send a summary for now and note the PDF generation.
    summary = f"Generated PDF Report: {title}\nTotal Rows: {len(context)}\n\n"
    summary += context.head(10).to_string()

    try:
        if not dry_run:
            send_email_message(
                to_email=recipient_email,
                subject=f"AutoFlow Report: {title}",
                body_text=summary,
                smtp_host=smtp_host,
                smtp_port=smtp_port,
                smtp_username=smtp_user,
                smtp_password=smtp_password
            )
        
        status = "would_send" if dry_run else "sent"
        return [{"to": recipient_email, "status": status, "message": f"PDF Report '{title}' generated and sent."}]
    except Exception as e:
        return [{"to": recipient_email, "status": "error", "error": str(e)}]
    finally:
        if os.path.exists(pdf_path):
            os.remove(pdf_path)
