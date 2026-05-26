from __future__ import annotations

import copy
import re
from typing import Any

from pydantic import ValidationError

from app.core.config import settings
from app.db.schemas import AutomationParams, ScheduleConfig, validate_automation_params
from app.llm.client import StructuredLLMClient

WEEKDAY_MAP = {
    "monday": "mon",
    "tuesday": "tue",
    "wednesday": "wed",
    "thursday": "thu",
    "friday": "fri",
    "saturday": "sat",
    "sunday": "sun",
}
MONTH_MAP = {
    "january": 1,
    "jan": 1,
    "february": 2,
    "feb": 2,
    "march": 3,
    "mar": 3,
    "april": 4,
    "apr": 4,
    "may": 5,
    "june": 6,
    "jun": 6,
    "july": 7,
    "jul": 7,
    "august": 8,
    "aug": 8,
    "september": 9,
    "sep": 9,
    "sept": 9,
    "october": 10,
    "oct": 10,
    "november": 11,
    "nov": 11,
    "december": 12,
    "dec": 12,
}
MONTH_PATTERN = "|".join(sorted(MONTH_MAP.keys(), key=len, reverse=True))

EMAIL_PATTERN = re.compile(r"([a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+)")
TWELVE_HOUR_TIME_PATTERN = re.compile(
    r"(?:(?:at|every)\s+)?(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)\b",
    re.IGNORECASE,
)
TWENTY_FOUR_HOUR_TIME_PATTERN = re.compile(
    r"(?:(?:at|every)\s+)?([01]?\d|2[0-3]):([0-5]\d)\b"
)
INTERVAL_HOURS_PATTERN = re.compile(r"\bevery\s+(\d+)\s+hours?\b", re.IGNORECASE)
INTERVAL_MINUTES_PATTERN = re.compile(r"\bevery\s+(\d+)\s+minutes?\b", re.IGNORECASE)
MONTH_NAME_DAY_PATTERN = re.compile(
    rf"\b(?:on\s+)?(?P<month>{MONTH_PATTERN})\s+(?P<day>\d{{1,2}})(?:st|nd|rd|th)?\b",
    re.IGNORECASE,
)
DAY_OF_MONTH_PATTERNS = [
    re.compile(r"\bon\s+the\s+(?P<day>\d{1,2})(?:st|nd|rd|th)\b", re.IGNORECASE),
    re.compile(r"\bon\s+day\s+(?P<day>\d{1,2})\b", re.IGNORECASE),
    re.compile(r"\bon\s+(?P<day>\d{1,2})(?:st|nd|rd|th)\b", re.IGNORECASE),
    re.compile(r"\bthe\s+(?P<day>\d{1,2})(?:st|nd|rd|th)\s+day\s+of\s+the\s+month\b", re.IGNORECASE),
]
YEARLY_KEYWORDS = ("every year", "yearly", "annually", "each year")
MONTHLY_KEYWORDS = ("every month", "monthly", "each month")
DAILY_KEYWORDS = (
    "every day",
    "everyday",
    "daily",
    "every morning",
    "every evening",
    "every night",
)


def _build_file_context(data_source_path: str | None) -> str | None:
    """Read a CSV file and return a brief context string with columns and sample rows."""
    if not data_source_path:
        return None
    try:
        import pandas as pd
        import os
        if not os.path.exists(data_source_path):
            return None
        df = pd.read_csv(data_source_path)
        columns = list(df.columns)
        sample_rows = df.head(3).to_dict(orient="records")
        lines = [f"Filename: {os.path.basename(data_source_path)}"]
        lines.append(f"Total rows: {len(df)}")
        lines.append(f"Columns: {', '.join(columns)}")
        lines.append("Sample data (first 3 rows):")
        for i, row in enumerate(sample_rows, 1):
            lines.append(f"  Row {i}: {row}")
        lines.append("Use EXACT column names from this file in your JSON output.")
        return "\n".join(lines)
    except Exception:
        return None


def extract_intent(
    sentence: str,
    data_source_path: str | None = None,
    *,
    default_email: str | None = None,
    recipient_email_override: str | None = None,
) -> AutomationParams:
    last_error: Exception | None = None
    if settings.llm_provider != "stub":
        client = StructuredLLMClient()
        model_payload: dict[str, Any] | None = None
        file_context = _build_file_context(data_source_path)
        for _ in range(2):
            try:
                model_payload = client.extract_json(
                    sentence,
                    error_feedback=str(last_error) if last_error else None,
                    existing_payload=model_payload,
                    file_context=file_context,
                )
                if data_source_path:
                    model_payload["sheet_path"] = data_source_path
                return validate_automation_params(model_payload)
            except (ValueError, ValidationError) as exc:
                last_error = exc
        raise RuntimeError("Could not understand your request. Please rephrase.")

    payload = _build_stub_payload(
        sentence,
        data_source_path=data_source_path,
        default_email=default_email,
        recipient_email_override=recipient_email_override,
    )
    return validate_automation_params(payload)



def apply_modification(existing_payload: dict[str, Any], modification_text: str) -> AutomationParams:
    updated_payload = copy.deepcopy(existing_payload)
    lower_text = modification_text.lower()

    current_schedule = updated_payload.get("schedule", {})
    schedule, has_schedule_change = _parse_schedule(
        lower_text,
        defaults=current_schedule,
    )
    if has_schedule_change:
        updated_payload["schedule"] = schedule

    if updated_payload["template"] == "overdue_reminder":
        overdue_match = re.search(r"(\d+)\s*day", lower_text)
        if overdue_match:
            updated_payload["overdue_days"] = int(overdue_match.group(1))
    elif updated_payload["template"] == "low_stock_alert":
        threshold_match = re.search(
            r"(?:threshold|below|under|less than)\D*(\d+)",
            lower_text,
        )
        if threshold_match:
            updated_payload["threshold"] = int(threshold_match.group(1))
        extracted_email = _extract_email(modification_text)
        if extracted_email:
            updated_payload["recipient_email"] = extracted_email
    elif updated_payload["template"] == "weekly_report":
        extracted_email = _extract_email(modification_text)
        if extracted_email:
            updated_payload["recipient_email"] = extracted_email

    if "title" in lower_text and updated_payload["template"] == "weekly_report":
        title_match = re.search(r"title(?: to| as)?\s+(.+)", modification_text, re.IGNORECASE)
        if title_match:
            updated_payload["report_title"] = title_match.group(1).strip().rstrip(".")

    return validate_automation_params(updated_payload)


def retry_after_sandbox_failure(
    sentence: str,
    existing_payload: dict[str, Any],
    error_text: str,
    data_source_path: str | None = None,
    *,
    default_email: str | None = None,
    recipient_email_override: str | None = None,
) -> AutomationParams:
    if settings.llm_provider == "stub":
        if existing_payload.get("template") == "overdue_reminder":
            existing_payload.setdefault(
                "message_template",
                "Hi {name}, payment of {amount} is overdue.",
            )
        if (
            existing_payload.get("template") in {"weekly_report", "low_stock_alert"}
            and (recipient_email_override or default_email)
            and not existing_payload.get("recipient_email")
        ):
            existing_payload["recipient_email"] = recipient_email_override or default_email
        return validate_automation_params(existing_payload)

    client = StructuredLLMClient()
    last_error: Exception | None = None
    for _ in range(2):
        try:
            payload = client.extract_json(
                sentence,
                error_feedback=error_text if last_error is None else str(last_error),
                existing_payload=existing_payload,
            )
            if data_source_path:
                payload["sheet_path"] = data_source_path
            return validate_automation_params(payload)
        except (ValueError, ValidationError) as exc:
            last_error = exc
    raise RuntimeError("Automation could not be validated. Please check your data.")


def _build_stub_payload(
    sentence: str,
    data_source_path: str | None = None,
    *,
    default_email: str | None = None,
    recipient_email_override: str | None = None,
) -> dict[str, Any]:
    lower_text = sentence.lower()
    template = _infer_template(lower_text)

    if template == "overdue_reminder":
        overdue_days_match = re.search(r"(\d+)\s*day", lower_text)
        schedule, _ = _parse_schedule(lower_text, defaults={"type": "cron", "hour": 9, "minute": 0})
        return {
            "template": "overdue_reminder",
            "sheet_path": data_source_path or "",
            "overdue_days": int(overdue_days_match.group(1)) if overdue_days_match else 7,
            "message_template": "Hi {name}, payment of {amount} is overdue. Please clear it soon.",
            "schedule": schedule,
        }

    if template == "low_stock_alert":
        threshold_match = re.search(
            r"(?:below|under|less than|threshold)\D*(\d+)",
            lower_text,
        )
        extracted_email = _extract_email(sentence)
        schedule, _ = _parse_schedule(lower_text, defaults={"type": "cron", "hour": 9, "minute": 0})
        return {
            "template": "low_stock_alert",
            "sheet_path": data_source_path or "",
            "quantity_column": "quantity",
            "threshold": int(threshold_match.group(1)) if threshold_match else 10,
            "recipient_email": (
                extracted_email
                if extracted_email
                else (recipient_email_override or default_email or "ops@example.com")
            ),
            "schedule": schedule,
        }

    extracted_email = _extract_email(sentence)
    schedule, _ = _parse_schedule(
        lower_text,
        defaults={"type": "cron", "day_of_week": "fri", "hour": 18, "minute": 0},
    )
    recipient_email = extracted_email or recipient_email_override
    if not recipient_email:
        raise ValueError("Please provide the report recipient email.")
    return {
        "template": "weekly_report",
        "sheet_path": data_source_path or "",
        "report_title": "Weekly Sales Report",
        "recipient_email": recipient_email,
        "schedule": schedule,
    }


def _infer_template(lower_text: str) -> str:
    if any(keyword in lower_text for keyword in ["stock", "inventory"]):
        return "low_stock_alert"
    if any(keyword in lower_text for keyword in ["report", "pdf", "sales summary"]):
        return "weekly_report"
    return "overdue_reminder"


def _parse_schedule(
    text: str,
    *,
    defaults: dict[str, Any] | None = None,
) -> tuple[dict[str, Any], bool]:
    schedule = ScheduleConfig.model_validate(defaults or {"type": "cron", "hour": 9, "minute": 0}).model_dump()
    found_change = False

    interval_schedule = _extract_interval_schedule(text, schedule)
    if interval_schedule is not None:
        return interval_schedule, True

    hour, minute, has_time_change = _extract_time(text, schedule["hour"], schedule["minute"])
    found_change = found_change or has_time_change

    if _is_yearly_schedule(text):
        month, day = _extract_yearly_date(text, schedule)
        schedule.update(
            {
                "type": "cron",
                "day_of_week": None,
                "day_of_month": day,
                "month": month,
                "hour": hour,
                "minute": minute,
                "interval_minutes": None,
            }
        )
        return ScheduleConfig.model_validate(schedule).model_dump(), True

    if _is_monthly_schedule(text):
        day_of_month = _extract_day_of_month(text) or schedule.get("day_of_month") or 1
        schedule.update(
            {
                "type": "cron",
                "day_of_week": None,
                "day_of_month": day_of_month,
                "month": None,
                "hour": hour,
                "minute": minute,
                "interval_minutes": None,
            }
        )
        return ScheduleConfig.model_validate(schedule).model_dump(), True

    weekly_day = _extract_weekly_day(text)
    if weekly_day is not None or _is_weekly_schedule(text):
        schedule.update(
            {
                "type": "cron",
                "day_of_week": weekly_day or _default_weekly_day(schedule),
                "day_of_month": None,
                "month": None,
                "hour": hour,
                "minute": minute,
                "interval_minutes": None,
            }
        )
        return ScheduleConfig.model_validate(schedule).model_dump(), True

    if any(phrase in text for phrase in DAILY_KEYWORDS):
        schedule.update(
            {
                "type": "cron",
                "day_of_week": None,
                "day_of_month": None,
                "month": None,
                "hour": hour,
                "minute": minute,
                "interval_minutes": None,
            }
        )
        return ScheduleConfig.model_validate(schedule).model_dump(), True

    if has_time_change:
        schedule.update({"hour": hour, "minute": minute})
        return ScheduleConfig.model_validate(schedule).model_dump(), True

    return ScheduleConfig.model_validate(schedule).model_dump(), found_change


def _extract_interval_schedule(text: str, defaults: dict[str, Any]) -> dict[str, Any] | None:
    minutes_match = INTERVAL_MINUTES_PATTERN.search(text)
    if minutes_match:
        interval_minutes = int(minutes_match.group(1))
        return ScheduleConfig.model_validate(
            {
                "type": "interval",
                "interval_minutes": interval_minutes,
                "hour": defaults.get("hour", 9),
                "minute": defaults.get("minute", 0),
            }
        ).model_dump()

    hours_match = INTERVAL_HOURS_PATTERN.search(text)
    if hours_match:
        interval_minutes = int(hours_match.group(1)) * 60
        return ScheduleConfig.model_validate(
            {
                "type": "interval",
                "interval_minutes": interval_minutes,
                "hour": defaults.get("hour", 9),
                "minute": defaults.get("minute", 0),
            }
        ).model_dump()

    return None


def _extract_email(text: str) -> str | None:
    match = EMAIL_PATTERN.search(text)
    if not match:
        return None
    return match.group(1).rstrip(".,;:")


def _extract_time(text: str, default_hour: int, default_minute: int) -> tuple[int, int, bool]:
    twelve_hour_match = TWELVE_HOUR_TIME_PATTERN.search(text)
    twenty_four_hour_match = TWENTY_FOUR_HOUR_TIME_PATTERN.search(text)
    if twelve_hour_match:
        raw_hour = int(twelve_hour_match.group(1))
        raw_minute = int(twelve_hour_match.group(2) or 0)
        meridiem = twelve_hour_match.group(3).lower()
        if meridiem == "pm" and raw_hour != 12:
            raw_hour += 12
        if meridiem == "am" and raw_hour == 12:
            raw_hour = 0
        return raw_hour, raw_minute, True
    if twenty_four_hour_match:
        return int(twenty_four_hour_match.group(1)), int(twenty_four_hour_match.group(2)), True
    return default_hour, default_minute, False


def _is_weekly_schedule(text: str) -> bool:
    return (
        "weekday" in text
        or "weekdays" in text
        or "weekend" in text
        or "weekends" in text
        or "every week" in text
        or "weekly" in text
    )


def _is_monthly_schedule(text: str) -> bool:
    return any(phrase in text for phrase in MONTHLY_KEYWORDS)


def _is_yearly_schedule(text: str) -> bool:
    if any(phrase in text for phrase in YEARLY_KEYWORDS):
        return True
    return bool(MONTH_NAME_DAY_PATTERN.search(text) and "every" in text)


def _extract_weekly_day(text: str) -> str | None:
    if "weekday" in text or "weekdays" in text:
        return "mon-fri"
    if "weekend" in text or "weekends" in text:
        return "sat,sun"

    for weekday, code in WEEKDAY_MAP.items():
        if weekday in text:
            return code
    return None


def _default_weekly_day(schedule: dict[str, Any]) -> str:
    day_of_week = schedule.get("day_of_week")
    if day_of_week:
        return day_of_week
    return "mon"


def _extract_day_of_month(text: str) -> int | None:
    for pattern in DAY_OF_MONTH_PATTERNS:
        match = pattern.search(text)
        if match:
            return int(match.group("day"))
    return None


def _extract_yearly_date(text: str, defaults: dict[str, Any]) -> tuple[int, int]:
    month_day_match = MONTH_NAME_DAY_PATTERN.search(text)
    if month_day_match:
        month = MONTH_MAP[month_day_match.group("month").lower()]
        day = int(month_day_match.group("day"))
        return month, day

    default_month = defaults.get("month") or 1
    default_day = defaults.get("day_of_month") or 1
    return default_month, default_day
