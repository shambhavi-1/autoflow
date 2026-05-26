from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path
from typing import Callable

from app.db.schemas import (
    AutomationParams,
    LowStockAlertParams,
    OverdueReminderParams,
    WeeklyReportParams,
    validate_automation_params,
)
from app.templates.base import Logger, TemplateExecutionResult
from app.templates.low_stock_alert import run as run_low_stock_alert
from app.templates.overdue_reminder import run as run_overdue_reminder
from app.templates.weekly_report import run as run_weekly_report

Runner = Callable[..., TemplateExecutionResult]
SANDBOX_DIR = Path(__file__).resolve().parents[1] / "sandbox"


@dataclass(frozen=True)
class TemplateDefinition:
    name: str
    display_name: str
    schema: type
    runner: Runner
    mock_data_path: Path


TEMPLATE_REGISTRY: dict[str, TemplateDefinition] = {
    "overdue_reminder": TemplateDefinition(
        name="overdue_reminder",
        display_name="Overdue Reminder",
        schema=OverdueReminderParams,
        runner=run_overdue_reminder,
        mock_data_path=SANDBOX_DIR / "mock_overdue_reminder.csv",
    ),
    "low_stock_alert": TemplateDefinition(
        name="low_stock_alert",
        display_name="Low Stock Alert",
        schema=LowStockAlertParams,
        runner=run_low_stock_alert,
        mock_data_path=SANDBOX_DIR / "mock_low_stock_alert.csv",
    ),
    "weekly_report": TemplateDefinition(
        name="weekly_report",
        display_name="Weekly Report",
        schema=WeeklyReportParams,
        runner=run_weekly_report,
        mock_data_path=SANDBOX_DIR / "mock_weekly_report.csv",
    ),
}


def get_template_definition(template_name: str) -> TemplateDefinition:
    definition = TEMPLATE_REGISTRY.get(template_name)
    if definition is None:
        raise ValueError(f"Unknown template '{template_name}'.")
    return definition


def get_mock_data_path(template_name: str) -> Path:
    return get_template_definition(template_name).mock_data_path


def execute_template(
    params: AutomationParams | dict,
    *,
    user_id: str | None = None,
    data_path: str | None = None,
    log: Callable[[str], None] | None = None,
    sandbox_mode: bool = False,
) -> TemplateExecutionResult:
    from engine.runner import execute_recipe
    from app.db.schemas import Recipe
    from app.templates.base import TemplateExecutionResult
    from app.db.database import SessionLocal
    from app.db.models import Credential
    
    validated = params if hasattr(params, "steps") or hasattr(params, "template") else validate_automation_params(params)
    
    if isinstance(validated, Recipe) or hasattr(validated, "steps"):
        recipe_dict = validated.model_dump() if hasattr(validated, "model_dump") else validated
        
        # Fetch credentials if user_id is provided and we're not in sandbox mode
        credentials = {}
        if user_id and not sandbox_mode:
            db = SessionLocal()
            try:
                creds = db.query(Credential).filter(Credential.user_id == user_id).all()
                for c in creds:
                    credentials[c.service] = c.encrypted_value
            finally:
                db.close()
        
        results = execute_recipe(
            recipe=recipe_dict,
            credentials=credentials, 
            file_path=data_path or "",
            dry_run=sandbox_mode,
            log_callback=log
        )
        
        return TemplateExecutionResult(
            sent_count=results["sent_count"],
            skipped_count=results["skipped_count"],
            error_count=results["error_count"],
            summary=f"Recipe executed: {results['sent_count']} sent, {results['error_count']} errors.",
            artifacts={}
        )

    definition = get_template_definition(validated.template)
    return definition.runner(
        validated,
        data_path=data_path,
        log=log,
        sandbox_mode=sandbox_mode,
    )
