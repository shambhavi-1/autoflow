from __future__ import annotations

from datetime import datetime
from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator, model_validator, ValidationError
import logging
from engine.registry import BLOCK_REGISTRY

logger = logging.getLogger(__name__)

Role = Literal["user", "admin"]
CredentialService = Literal["smtp", "telegram"]

class GoogleTokenRequest(BaseModel):
    token: str

class ForgotPasswordRequest(BaseModel):
    email: EmailStr

class ResetPasswordRequest(BaseModel):
    token: str
    new_password: str = Field(min_length=8, max_length=128)

    @field_validator("new_password")
    @classmethod
    def validate_password_strength(cls, v: str) -> str:
        if len(v) < 8:
            raise ValueError("Password must be at least 8 characters long.")
        if not any(c.isupper() for c in v):
            raise ValueError("Password must contain at least one uppercase letter.")
        if not any(c.islower() for c in v):
            raise ValueError("Password must contain at least one lowercase letter.")
        if not any(c.isdigit() for c in v):
            raise ValueError("Password must contain at least one number.")
        if not any(not c.isalnum() for c in v):
            raise ValueError("Password must contain at least one special character.")
        return v

class UserCreate(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)

    @field_validator("email")
    @classmethod
    def validate_email_format(cls, v: str) -> str:
        return v.lower().strip()

    @field_validator("password")
    @classmethod
    def validate_password_strength(cls, v: str) -> str:
        if len(v) < 8:
            raise ValueError("Password must be at least 8 characters long.")
        if not any(c.isupper() for c in v):
            raise ValueError("Password must contain at least one uppercase letter.")
        if not any(c.islower() for c in v):
            raise ValueError("Password must contain at least one lowercase letter.")
        if not any(c.isdigit() for c in v):
            raise ValueError("Password must contain at least one number.")
        if not any(not c.isalnum() for c in v):
            raise ValueError("Password must contain at least one special character.")
        return v


class UserRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    email: EmailStr
    role: Role
    is_active: bool
    created_at: datetime


class UserStatusResponse(BaseModel):
    status: str
    user_id: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class ScheduleConfig(BaseModel):
    type: Literal["cron", "interval"] = "cron"
    cadence: Literal["daily", "weekly", "monthly", "yearly", "interval"] = "daily"
    day_of_week: str | None = None
    day_of_month: int | None = Field(default=None, ge=1, le=31)
    month: int | None = Field(default=None, ge=1, le=12)
    hour: int = Field(ge=0, le=23, default=9)
    minute: int = Field(ge=0, le=59, default=0)
    interval_minutes: int | None = Field(default=None, ge=1)
    time: str | None = None

    @model_validator(mode="after")
    def normalize(self) -> "ScheduleConfig":
        if self.time:
            parts = self.time.split(":")
            if len(parts) >= 2:
                try:
                    self.hour = int(parts[0])
                    self.minute = int(parts[1])
                except ValueError:
                    pass

        if self.type == "interval":
            self.cadence = "interval"
            self.interval_minutes = self.interval_minutes or 1440
            self.day_of_week = None
            self.day_of_month = None
            self.month = None
            return self

        if self.day_of_month is not None and self.day_of_week:
            raise ValueError("Choose either a weekday-based schedule or a calendar date schedule, not both.")

        if self.month is not None and self.day_of_month is None:
            raise ValueError("A yearly schedule requires a day of month.")

        if self.month is not None:
            self.cadence = "yearly"
        elif self.day_of_month is not None:
            self.cadence = "monthly"
        elif self.day_of_week:
            self.cadence = "weekly"
        else:
            self.cadence = "daily"
        return self


class OverdueReminderParams(BaseModel):
    template: Literal["overdue_reminder"]
    sheet_path: str
    overdue_days: int = Field(gt=0, le=365)
    message_template: str = Field(min_length=10, max_length=500)
    schedule: ScheduleConfig


class LowStockAlertParams(BaseModel):
    template: Literal["low_stock_alert"]
    sheet_path: str
    quantity_column: str
    threshold: int = Field(gt=0)
    recipient_email: str
    schedule: ScheduleConfig


class WeeklyReportParams(BaseModel):
    template: Literal["weekly_report"]
    sheet_path: str
    report_title: str
    recipient_email: str
    schedule: ScheduleConfig


# --- Dynamic Recipe Schemas ---

class RecipeStep(BaseModel):
    block: str
    params: dict[str, Any] = {}

    @field_validator("block")
    @classmethod
    def block_must_be_in_registry(cls, v: str) -> str:
        if v not in BLOCK_REGISTRY:
            raise ValueError(
                f"Block '{v}' does not exist. "
                f"Available blocks: {list(BLOCK_REGISTRY.keys())}"
            )
        return v

class Schedule(BaseModel):
    type: str = "cron"
    day_of_week: str | None = None
    hour: int
    minute: int = 0

    @field_validator("hour")
    @classmethod
    def valid_hour(cls, v: int) -> int:
        if not 0 <= v <= 23:
            raise ValueError("Hour must be between 0 and 23")
        return v

class Recipe(BaseModel):
    name: str
    steps: list[RecipeStep]
    schedule: Schedule

    @field_validator("steps")
    @classmethod
    def must_start_with_source(cls, v: list[RecipeStep]) -> list[RecipeStep]:
        if not v or not v[0].block.startswith("read_"):
            raise ValueError("First step must be a data source block (e.g., read_csv)")
        return v

    @field_validator("steps")
    @classmethod
    def must_end_with_log(cls, v: list[RecipeStep]) -> list[RecipeStep]:
        if not v or v[-1].block != "write_log":
            raise ValueError("Last step must be write_log")
        return v

AutomationParams = OverdueReminderParams | LowStockAlertParams | WeeklyReportParams | Recipe



class ModifyAutomationRequest(BaseModel):
    modification_text: str = Field(min_length=3, max_length=500)


class RunJobResponse(BaseModel):
    job_id: str
    status: str
    message: str


class AutomationRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    user_id: str
    name: str
    sentence: str
    template: str
    parameters_json: dict[str, Any]
    status: str
    data_source_type: str
    data_source_path: str
    cron_expression: str
    created_at: datetime
    last_run: datetime | None
    next_run: datetime | None


class ExecutionLogRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    job_id: str
    user_id: str
    run_at: datetime
    sent_count: int
    skipped_count: int
    error_count: int
    duration_ms: int
    status: str
    triggered_by: str
    summary: str
    log_text: str


class AdminOverviewRead(BaseModel):
    total_users: int
    active_users: int
    suspended_users: int
    total_automations: int
    active_automations: int
    paused_automations: int
    execution_count_24h: int
    failure_count_24h: int


class CredentialCreate(BaseModel):
    service: CredentialService
    key_name: str = Field(min_length=2, max_length=100)
    value: str = Field(min_length=1, max_length=2000)


class CredentialUpdate(BaseModel):
    value: str = Field(min_length=1, max_length=2000)


class CredentialRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    service: CredentialService
    key_name: str
    created_at: datetime



class TemplateRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    display_name: str
    description: str
    prompt_hint: str
    required_params: dict[str, Any]
    script_path: str
    version: int
    is_active: bool
    created_at: datetime
    updated_at: datetime


class TemplateCreate(BaseModel):
    name: str = Field(min_length=2, max_length=50)
    display_name: str = Field(min_length=2, max_length=80)
    description: str = Field(max_length=300)
    prompt_hint: str = Field(max_length=500)
    required_params: dict[str, Any]
    script_path: str


class TemplateUpdate(BaseModel):
    display_name: str | None = Field(None, min_length=2, max_length=80)
    description: str | None = Field(None, max_length=300)
    prompt_hint: str | None = Field(None, max_length=500)
    is_active: bool | None = None


class AdminAuditLogRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    admin_user_id: str
    action_type: str
    resource_type: str
    resource_id: str | None
    before_snapshot: dict[str, Any] | None
    after_snapshot: dict[str, Any] | None
    ip_address: str
    user_agent: str
    performed_at: datetime
    notes: str | None


class PlatformMetricsRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    recorded_at: datetime
    active_users_today: int
    jobs_run_today: int
    jobs_error_today: int
    llm_calls_1h: int
    llm_success_rate_1h: float
    llm_avg_latency_ms_1h: float
    sandbox_pass_rate_1h: float
    active_jobs_total: int
    paused_jobs_total: int
    db_size_bytes: int


class AnnouncementRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    message: str
    type: str
    created_by: str
    created_at: datetime
    expires_at: datetime
    is_active: bool


class AnnouncementCreate(BaseModel):
    message: str
    type: Literal["info", "warning", "critical"] = "info"
    expires_at: datetime


class RateLimitOverrideRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    user_id: str
    daily_automations: int
    hourly_llm_calls: int
    manual_triggers_hour: int
    granted_by: str
    granted_at: datetime
    expires_at: datetime | None


TEMPLATE_SCHEMA_MAP = {
    "overdue_reminder": OverdueReminderParams,
    "low_stock_alert": LowStockAlertParams,
    "weekly_report": WeeklyReportParams,
}


def validate_automation_params(payload: dict) -> AutomationParams:
    """
    Validates automation parameters.
    Supports both legacy templates and dynamic Recipes.
    """
    if "steps" in payload:
        try:
            return Recipe.model_validate(payload)
        except (ValidationError, ValueError):
            # Fallback to mapping if direct Recipe validation fails
            return _map_recipe_to_params(payload)

    template = payload.get("template")
    schema = TEMPLATE_SCHEMA_MAP.get(str(template))
    if schema is None:
        raise ValueError(f"Unsupported template '{template}'.")
    return schema.model_validate(payload)


def _map_recipe_to_params(recipe_payload: dict[str, Any]) -> AutomationParams:
    """Translates a generic Building Block recipe into our internal template parameters."""
    raw_steps = recipe_payload.get("steps", [])
    schedule = recipe_payload.get("schedule", {})
    
    steps = []
    for s in raw_steps:
        if "block" in s:
            steps.append(s)
        elif isinstance(s, dict) and len(s) == 1:
            k, v = list(s.items())[0]
            steps.append({"block": k, "params": v})
        else:
            steps.append(s)
            
    block_names = [s.get("block") for s in steps]
    action_step = next((s for s in steps if s.get("block") in ("send_email", "send_telegram", "generate_pdf")), {})
    action_params = action_step.get("params", {})
    
    # Extract recipient from various possible keys defined in BLOCK_REGISTRY
    recipient = (
        action_params.get("recipient_email_column") or 
        action_params.get("chat_id_column") or 
        action_params.get("to") or 
        action_params.get("recipient_email") or 
        ""
    )
    
    # 1. Check for Overdue/Time-based or Message-heavy Automations
    if any(b in block_names for b in ("filter_by_days_overdue", "send_telegram", "filter_by_date_equals_today")):
        filter_step = next((s for s in steps if s.get("block") in ("filter_by_days_overdue", "filter_by_date_equals_today")), {})
        filter_params = filter_step.get("params", {})
        overdue_days = filter_params.get("days", 0)
        
        return OverdueReminderParams(
            template="overdue_reminder",
            sheet_path=recipe_payload.get("sheet_path", ""),
            overdue_days=max(0, int(overdue_days)), # 0 for date_equals_today cases
            message_template=(
                action_params.get("message_template") or 
                action_params.get("message") or 
                action_params.get("body") or 
                "AutoFlow Notification: Action required."
            ),
            schedule=ScheduleConfig.model_validate(schedule)
        )

    # 2. Check for Threshold-based alerts (Low Stock, Attendance, etc.)
    if any(b in block_names for b in ("filter_by_value_below", "filter_by_value_above")):
        try:
            filter_step = next((s for s in steps if s.get("block") in ("filter_by_value_below", "filter_by_value_above")), {})
            filter_params = filter_step.get("params", {})
            return LowStockAlertParams(
                template="low_stock_alert",
                sheet_path=recipe_payload.get("sheet_path", ""),
                quantity_column=filter_params.get("column") or filter_params.get("quantity_column") or "quantity",
                threshold=int(filter_params.get("threshold", 10)),
                recipient_email=recipient,
                schedule=ScheduleConfig.model_validate(schedule)
            )
        except Exception as e:
            logger.error(f"Mapping error in threshold alert: {e}")
            pass
        
    # 3. Default to Weekly Report (Report Engine) for PDF/Summaries
    return WeeklyReportParams(
        template="weekly_report",
        sheet_path=recipe_payload.get("sheet_path", ""),
        report_title=recipe_payload.get("name") or action_params.get("title") or "New Automation",
        recipient_email=recipient,
        schedule=ScheduleConfig.model_validate(schedule)
    )
