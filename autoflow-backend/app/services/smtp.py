from __future__ import annotations

import mimetypes
import smtplib
from email.message import EmailMessage
from pathlib import Path

from app.core.config import settings


class SMTPServiceError(RuntimeError):
    """Raised when SMTP sending cannot be completed."""


def send_email_message(
    *,
    to_email: str,
    subject: str,
    body_text: str,
    attachment_paths: list[str] | None = None,
    smtp_host: str | None = None,
    smtp_port: int | None = None,
    smtp_username: str | None = None,
    smtp_password: str | None = None,
    smtp_from_email: str | None = None,
    smtp_use_ssl: bool | None = None,
    smtp_use_starttls: bool | None = None,
) -> None:
    host = smtp_host or settings.smtp_host
    port = smtp_port or settings.smtp_port
    user = smtp_username or settings.smtp_username
    password = smtp_password or settings.smtp_password
    from_email = smtp_from_email or settings.smtp_from_email or user
    use_ssl = smtp_use_ssl if smtp_use_ssl is not None else settings.smtp_use_ssl
    use_starttls = smtp_use_starttls if smtp_use_starttls is not None else settings.smtp_use_starttls

    if not host:
        raise SMTPServiceError("SMTP_HOST is not configured.")
    if not user:
        raise SMTPServiceError("SMTP_USERNAME is not configured.")
    if not password:
        raise SMTPServiceError("SMTP_PASSWORD is not configured.")
    if not from_email:
        raise SMTPServiceError("Sender email is required.")

    message = EmailMessage()
    message["Subject"] = subject
    message["From"] = _format_from_header(from_email)
    message["To"] = to_email
    message.set_content(body_text)

    for attachment_path in attachment_paths or []:
        _attach_file(message, attachment_path)

    try:
        if use_ssl:
            with smtplib.SMTP_SSL(host, port, timeout=20) as smtp:
                smtp.login(user, password)
                smtp.send_message(message)
        else:
            with smtplib.SMTP(host, port, timeout=20) as smtp:
                smtp.ehlo()
                if use_starttls:
                    smtp.starttls()
                    smtp.ehlo()
                smtp.login(user, password)
                smtp.send_message(message)
    except Exception as exc:
        raise SMTPServiceError(str(exc)) from exc


def _attach_file(message: EmailMessage, attachment_path: str) -> None:
    path = Path(attachment_path)
    if not path.exists():
        raise SMTPServiceError(f"Attachment not found: {path.name}")

    mime_type, _ = mimetypes.guess_type(path.name)
    if mime_type:
        maintype, subtype = mime_type.split("/", maxsplit=1)
    else:
        maintype, subtype = "application", "octet-stream"

    with path.open("rb") as file_handle:
        message.add_attachment(
            file_handle.read(),
            maintype=maintype,
            subtype=subtype,
            filename=path.name,
        )


def _format_from_header(from_email: str) -> str:
    if settings.smtp_from_name:
        return f"{settings.smtp_from_name} <{from_email}>"
    return from_email
