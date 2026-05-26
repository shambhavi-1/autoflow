from __future__ import annotations

from app.db.schemas import LowStockAlertParams
from app.services.smtp import SMTPServiceError, send_email_message
from app.templates.base import (
    Logger,
    TemplateExecutionResult,
    ensure_required_columns,
    load_csv_rows,
    parse_number,
)


def run(
    params: LowStockAlertParams,
    *,
    data_path: str | None = None,
    log: Logger | None = None,
    sandbox_mode: bool = False,
) -> TemplateExecutionResult:
    logger = log or (lambda message: None)
    rows = load_csv_rows(data_path or params.sheet_path)
    ensure_required_columns(rows, [params.quantity_column])

    low_stock_items: list[dict[str, str]] = []
    skipped = 0
    errors = 0

    for row in rows:
        try:
            quantity = int(parse_number(row[params.quantity_column]))
            item_name = row.get("product") or row.get("item") or row.get("name") or "Unknown item"
            if quantity < params.threshold:
                low_stock_items.append({**row, "_item_name": item_name, "_quantity": str(quantity)})
                logger(f"Low stock found: {item_name} has quantity {quantity}.")
            else:
                skipped += 1
        except Exception as exc:
            errors += 1
            logger(f"Skipped row due to invalid data: {exc}")

    sent_count = 0
    if low_stock_items:
        subject = f"AutoFlow low stock alert: {len(low_stock_items)} item(s)"
        body = _build_alert_body(low_stock_items, params.threshold)
        if sandbox_mode:
            logger(
                f"Would send stock alert email to {params.recipient_email} with {len(low_stock_items)} items."
            )
            sent_count = 1
        else:
            try:
                send_email_message(
                    to_email=params.recipient_email,
                    subject=subject,
                    body_text=body,
                )
                logger(
                    f"Sent stock alert email to {params.recipient_email} with {len(low_stock_items)} items."
                )
                sent_count = 1
            except SMTPServiceError as exc:
                errors += 1
                logger(f"Failed to send stock alert email to {params.recipient_email}: {exc}")
    else:
        logger("No low-stock items found. No alert sent.")

    summary = (
        f"Scanned {len(rows)} rows. Found {len(low_stock_items)} low-stock items. "
        f"Sent {sent_count} email alerts. {errors} failures."
    )
    logger(summary)
    return TemplateExecutionResult(
        sent_count=sent_count,
        skipped_count=skipped,
        error_count=errors,
        summary=summary,
    )


def _build_alert_body(low_stock_items: list[dict[str, str]], threshold: int) -> str:
    lines = [
        f"AutoFlow detected {len(low_stock_items)} item(s) below the threshold of {threshold}.",
        "",
        "Low-stock items:",
    ]
    for item in low_stock_items:
        lines.append(f"- {item['_item_name']}: quantity {item['_quantity']}")
    return "\n".join(lines)
