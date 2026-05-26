from __future__ import annotations

from datetime import datetime
from pathlib import Path
from re import sub

from app.core.config import settings
from app.db.schemas import WeeklyReportParams
from app.services.smtp import SMTPServiceError, send_email_message
from app.templates.base import Logger, TemplateExecutionResult, load_csv_rows, parse_number


def run(
    params: WeeklyReportParams,
    *,
    data_path: str | None = None,
    log: Logger | None = None,
    sandbox_mode: bool = False,
) -> TemplateExecutionResult:
    logger = log or (lambda message: None)
    rows = load_csv_rows(data_path or params.sheet_path)

    total_sales = 0.0
    valid_rows = 0
    errors = 0

    for row in rows:
        amount_text = row.get("amount") or row.get("sale_amount") or row.get("total") or "0"
        try:
            total_sales += parse_number(amount_text)
            valid_rows += 1
        except Exception as exc:
            errors += 1
            logger(f"Skipped report row due to invalid amount: {exc}")

    report_path = _build_report(
        report_title=params.report_title,
        order_count=valid_rows,
        total_sales=total_sales,
        sandbox_mode=sandbox_mode,
    )

    sent_count = 0
    if sandbox_mode:
        logger(f"Would email weekly report to {params.recipient_email}: {report_path.name}")
        sent_count = 1
    else:
        try:
            send_email_message(
                to_email=params.recipient_email,
                subject=params.report_title,
                body_text=_build_report_email_body(
                    report_title=params.report_title,
                    order_count=valid_rows,
                    total_sales=total_sales,
                ),
                attachment_paths=[str(report_path)],
            )
            logger(f"Sent weekly report to {params.recipient_email}: {report_path.name}")
            sent_count = 1
        except SMTPServiceError as exc:
            errors += 1
            logger(f"Failed to send weekly report to {params.recipient_email}: {exc}")

    summary = (
        f"Processed {len(rows)} rows. Built report with {valid_rows} sales entries. "
        f"Sent {sent_count} email reports. {errors} failures."
    )
    logger(summary)
    return TemplateExecutionResult(
        sent_count=sent_count,
        skipped_count=max(len(rows) - valid_rows, 0),
        error_count=errors,
        summary=summary,
        artifacts={"report_path": str(report_path)},
    )


def _build_report(
    *,
    report_title: str,
    order_count: int,
    total_sales: float,
    sandbox_mode: bool,
) -> Path:
    settings.ensure_directories()
    timestamp = datetime.now().strftime("%Y%m%d-%H%M%S")
    slug = sub(r"[^a-zA-Z0-9]+", "-", report_title.lower()).strip("-") or "weekly-report"
    if sandbox_mode:
        target_path = settings.generated_reports_dir / f"{slug}-{timestamp}-sandbox.txt"
        target_path.write_text(
            "\n".join(
                [
                    report_title,
                    f"Orders: {order_count}",
                    f"Total sales: {total_sales:.2f}",
                ]
            ),
            encoding="utf-8",
        )
        return target_path

    pdf_path = settings.generated_reports_dir / f"{slug}-{timestamp}.pdf"
    try:
        from reportlab.lib.pagesizes import A4
        from reportlab.pdfgen import canvas

        canvas_obj = canvas.Canvas(str(pdf_path), pagesize=A4)
        canvas_obj.setTitle(report_title)
        canvas_obj.drawString(72, 800, report_title)
        canvas_obj.drawString(72, 770, f"Orders processed: {order_count}")
        canvas_obj.drawString(72, 740, f"Total sales: {total_sales:.2f}")
        canvas_obj.save()
        return pdf_path
    except Exception:
        fallback_path = pdf_path.with_suffix(".txt")
        fallback_path.write_text(
            "\n".join(
                [
                    report_title,
                    f"Orders: {order_count}",
                    f"Total sales: {total_sales:.2f}",
                ]
            ),
            encoding="utf-8",
        )
        return fallback_path


def _build_report_email_body(*, report_title: str, order_count: int, total_sales: float) -> str:
    return "\n".join(
        [
            f"{report_title} is ready.",
            "",
            f"Orders processed: {order_count}",
            f"Total sales: {total_sales:.2f}",
            "",
            "The generated report is attached to this email.",
        ]
    )
