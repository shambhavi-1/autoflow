from __future__ import annotations

import csv
import io
from dataclasses import dataclass, field
from datetime import date, datetime
from pathlib import Path
from typing import Any, Callable

import httpx

Logger = Callable[[str], None]


@dataclass
class TemplateExecutionResult:
    sent_count: int = 0
    skipped_count: int = 0
    error_count: int = 0
    summary: str = ""
    artifacts: dict[str, Any] = field(default_factory=dict)


def normalize_sheet_path(sheet_path: str) -> str:
    if "docs.google.com/spreadsheets" in sheet_path and "/edit" in sheet_path:
        return sheet_path.split("/edit", maxsplit=1)[0] + "/export?format=csv"
    return sheet_path


def load_csv_rows(sheet_path: str) -> list[dict[str, str]]:
    normalized_path = normalize_sheet_path(sheet_path)
    if normalized_path.startswith(("http://", "https://")):
        with httpx.Client(timeout=15.0) as client:
            response = client.get(normalized_path)
            response.raise_for_status()
            content = response.text
    else:
        content = Path(normalized_path).read_text(encoding="utf-8")

    reader = csv.DictReader(io.StringIO(content))
    return [{key: (value or "").strip() for key, value in row.items() if key} for row in reader]


def ensure_required_columns(rows: list[dict[str, str]], required_columns: list[str]) -> None:
    if not rows:
        raise ValueError("CSV file is empty.")
    available_columns = set(rows[0].keys())
    missing_columns = [column for column in required_columns if column not in available_columns]
    if missing_columns:
        raise ValueError(f"Your CSV is missing required columns: {', '.join(missing_columns)}")


def parse_date(value: str) -> date:
    for fmt in ("%Y-%m-%d", "%d-%m-%Y", "%d/%m/%Y", "%Y/%m/%d", "%m/%d/%Y"):
        try:
            return datetime.strptime(value.strip(), fmt).date()
        except ValueError:
            continue
    raise ValueError(f"Unsupported date format: {value}")


def parse_number(value: str) -> float:
    cleaned = value.replace(",", "").replace("Rs.", "").replace("INR", "").strip()
    return float(cleaned)
