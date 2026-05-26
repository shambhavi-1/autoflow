from __future__ import annotations

from datetime import UTC, datetime

from app.db.schemas import OverdueReminderParams
from app.services.smtp import SMTPServiceError, send_email_message
from app.services.telegram import TelegramServiceError, send_text_message
from app.templates.base import (
    Logger,
    TemplateExecutionResult,
    load_csv_rows,
    parse_date,
)


def run(
    params: OverdueReminderParams,
    *,
    data_path: str | None = None,
    log: Logger | None = None,
    sandbox_mode: bool = False,
) -> TemplateExecutionResult:
    logger = log or (lambda message: None)
    rows = load_csv_rows(data_path or params.sheet_path)
    _ensure_required_columns(rows)

    today = datetime.now(UTC).date()
    overdue_rows: list[dict[str, str]] = []
    skipped = 0
    errors = 0

    for row in rows:
        try:
            if _is_paid_row(row):
                skipped += 1
                logger(
                    f"Skipped {row.get('name', 'customer')} because the row is marked paid."
                )
                continue
            due_date = parse_date(row["due_date"])
            overdue_days = (today - due_date).days
            if overdue_days > params.overdue_days:
                overdue_rows.append(row)
                logger(
                    f"Overdue customer detected: {row['name']} is {overdue_days} days overdue."
                )
            else:
                skipped += 1
        except Exception as exc:
            errors += 1
            logger(f"Skipped row due to invalid data: {exc}")

    sent_count = 0
    telegram_sent_count = 0
    email_sent_count = 0
    for row in overdue_rows:
        message = params.message_template.format(
            name=row.get("name", "Customer"),
            amount=row.get("amount", "0"),
            due_date=row.get("due_date", ""),
        )
        telegram_chat_id = _extract_chat_id(row)
        email = _extract_email(row)

        if not telegram_chat_id and not email:
            errors += 1
            logger(
                f"Skipped {row.get('name', 'customer')} because the row has neither Telegram chat id nor email."
            )
            continue

        if telegram_chat_id:
            if sandbox_mode:
                logger(f"Would send Telegram reminder to {telegram_chat_id}: {message}")
                sent_count += 1
                telegram_sent_count += 1
            else:
                try:
                    send_text_message(telegram_chat_id, message)
                    logger(f"Sent Telegram reminder to {telegram_chat_id}: {message}")
                    sent_count += 1
                    telegram_sent_count += 1
                except TelegramServiceError as exc:
                    errors += 1
                    logger(f"Failed to send Telegram reminder to {telegram_chat_id}: {exc}")

        if email:
            subject = _build_email_subject(row)
            body = _build_email_body(message, row)
            if sandbox_mode:
                logger(f"Would send overdue reminder email to {email}: {subject}")
                sent_count += 1
                email_sent_count += 1
            else:
                try:
                    send_email_message(
                        to_email=email,
                        subject=subject,
                        body_text=body,
                    )
                    logger(f"Sent overdue reminder email to {email}: {subject}")
                    sent_count += 1
                    email_sent_count += 1
                except SMTPServiceError as exc:
                    errors += 1
                    logger(f"Failed to send overdue reminder email to {email}: {exc}")

    summary = (
        f"Scanned {len(rows)} rows. Found {len(overdue_rows)} overdue customers. "
        f"Sent {sent_count} reminders total "
        f"({telegram_sent_count} Telegram, {email_sent_count} email). {errors} failures."
    )
    logger(summary)
    return TemplateExecutionResult(
        sent_count=sent_count,
        skipped_count=skipped,
        error_count=errors,
        summary=summary,
    )


def _ensure_required_columns(rows: list[dict[str, str]]) -> None:
    if not rows:
        raise ValueError("CSV file is empty.")
    available_columns = set(rows[0].keys())
    required_columns = {"name", "amount", "due_date"}
    missing_columns = sorted(column for column in required_columns if column not in available_columns)
    if missing_columns:
        raise ValueError(f"Your CSV is missing required columns: {', '.join(missing_columns)}")
    if not any(
        column in available_columns
        for column in ("telegram_chat_id", "chat_id", "email", "email_address", "recipient_email")
    ):
        raise ValueError("Your CSV must include a Telegram chat id column or an email column.")


def _extract_chat_id(row: dict[str, str]) -> str | None:
    chat_id = row.get("telegram_chat_id") or row.get("chat_id")
    return chat_id.strip() if chat_id else None


def _extract_email(row: dict[str, str]) -> str | None:
    email = row.get("email") or row.get("email_address") or row.get("recipient_email")
    return email.strip() if email else None


def _build_email_subject(row: dict[str, str]) -> str:
    customer_name = row.get("name", "Customer").strip() or "Customer"
    return f"Payment reminder for {customer_name}"


def _build_email_body(message: str, row: dict[str, str]) -> str:
    customer_name = row.get("name", "Customer").strip() or "Customer"
    amount = row.get("amount", "0")
    due_date = row.get("due_date", "")
    return (
        f"Hello {customer_name},\n\n"
        f"{message}\n\n"
        f"Amount due: {amount}\n"
        f"Due date: {due_date}\n\n"
        "Please clear the outstanding amount at the earliest.\n\n"
        "Regards,\n"
        "AutoFlow"
    )


def _is_paid_row(row: dict[str, str]) -> bool:
    paid_fields = [
        row.get("status", ""),
        row.get("payment_status", ""),
        row.get("paid", ""),
        row.get("is_paid", ""),
    ]
    paid_tokens = {"paid", "complete", "completed", "settled", "done", "yes", "true", "1"}
    return any(value.strip().lower() in paid_tokens for value in paid_fields if value)
