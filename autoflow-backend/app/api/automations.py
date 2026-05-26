from __future__ import annotations

from datetime import UTC, datetime
from pathlib import Path
from uuid import uuid4

from fastapi import APIRouter, Depends, File, Form, HTTPException, Response, UploadFile, status
from pydantic import ValidationError
from sqlalchemy import desc, select
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_db_session
from app.core.config import settings
from app.db.models import Job, User
from app.db.schemas import AutomationRead, ModifyAutomationRequest, RunJobResponse
from app.llm.extractor import apply_modification, extract_intent, retry_after_sandbox_failure
from app.sandbox.runner import sandbox_test
from app.scheduler.job_runner import start_manual_job
from app.scheduler.setup import scheduler_service
from app.templates.registry import get_template_definition
from app.llm.query_assistant import answer_query
from pydantic import BaseModel

router = APIRouter(prefix="/api/automations", tags=["automations"])

MAX_UPLOAD_SIZE_BYTES = 5 * 1024 * 1024


@router.post("/create", response_model=AutomationRead, status_code=status.HTTP_201_CREATED)
async def create_automation(
    sentence: str = Form(...),
    file: UploadFile | None = File(default=None),
    google_sheets_url: str | None = Form(default=None),
    recipient_email: str | None = Form(default=None),
    db: Session = Depends(get_db_session),
    current_user: User = Depends(get_current_user),
) -> Job:
    if file is None and not google_sheets_url:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Upload a CSV file or provide a Google Sheets URL.",
        )

    data_source_type = "google_sheets" if google_sheets_url else "csv"
    data_source_path = google_sheets_url or await _save_upload(current_user.id, file)

    try:
        extracted = extract_intent(
            sentence,
            data_source_path=data_source_path,
            default_email=current_user.email,
            recipient_email_override=recipient_email,
        )
    except ValidationError as exc:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=exc.errors()) from exc
    except Exception as exc:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(exc)) from exc

    template_name = getattr(extracted, "template", "dynamic_recipe")
    sandbox_result = sandbox_test(extracted, None if template_name == "dynamic_recipe" else template_name)
    if not sandbox_result.passed:
        corrected = retry_after_sandbox_failure(
            sentence,
            extracted.model_dump(),
            sandbox_result.message,
            data_source_path=data_source_path,
            default_email=current_user.email,
            recipient_email_override=recipient_email,
        )
        template_name = getattr(corrected, "template", "dynamic_recipe")
        sandbox_result = sandbox_test(corrected, None if template_name == "dynamic_recipe" else template_name)
        if not sandbox_result.passed:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Automation could not be validated. {sandbox_result.message}",
            )
        extracted = corrected

    if template_name == "dynamic_recipe":
        display_name = getattr(extracted, "name", "Recipe")
    else:
        definition = get_template_definition(template_name)
        display_name = definition.display_name

    job = Job(
        user_id=current_user.id,
        name=_build_job_name(display_name, sentence),
        sentence=sentence,
        template=template_name,
        parameters_json=extracted.model_dump(),
        status="active",
        data_source_type=data_source_type,
        data_source_path=data_source_path,
        cron_expression=scheduler_service.to_cron_expression(extracted.schedule.model_dump()),
        scheduler_job_id=str(uuid4()),
    )
    db.add(job)
    db.commit()
    db.refresh(job)
    scheduler_service.add_or_update_job(job)
    db.commit()
    db.refresh(job)
    return job


@router.get("", response_model=list[AutomationRead])
def list_automations(
    db: Session = Depends(get_db_session),
    current_user: User = Depends(get_current_user),
) -> list[Job]:
    query = select(Job).where(Job.deleted_at.is_(None)).order_by(desc(Job.created_at))
    # Admins see all users' automations; regular users see only their own
    if current_user.role != "admin":
        query = query.where(Job.user_id == current_user.id)
    return db.scalars(query).all()


@router.get("/{job_id}", response_model=AutomationRead)
def get_automation(
    job_id: str,
    db: Session = Depends(get_db_session),
    current_user: User = Depends(get_current_user),
) -> Job:
    return _get_user_job(db, current_user.id, job_id, is_admin=current_user.role == "admin")


@router.patch("/{job_id}/modify", response_model=AutomationRead)
def modify_automation(
    job_id: str,
    payload: ModifyAutomationRequest,
    db: Session = Depends(get_db_session),
    current_user: User = Depends(get_current_user),
) -> Job:
    job = _get_user_job(db, current_user.id, job_id, is_admin=current_user.role == "admin")
    try:
        updated_params = apply_modification(job.parameters_json, payload.modification_text)
    except ValidationError as exc:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=exc.errors()) from exc

    sandbox_result = sandbox_test(updated_params, getattr(updated_params, "template", None))
    if not sandbox_result.passed:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Sandbox validation failed. {sandbox_result.message}",
        )

    previous_status = job.status
    job.parameters_json = updated_params.model_dump()
    job.cron_expression = scheduler_service.to_cron_expression(updated_params.schedule.model_dump())
    job.updated_at = datetime.now(UTC)
    if previous_status != "deleted":
        job.status = previous_status
    db.commit()
    scheduler_service.add_or_update_job(job)
    if previous_status == "paused":
        scheduler_service.pause_job(job.id)
    db.commit()
    db.refresh(job)
    return job


@router.post("/{job_id}/replace-file", response_model=AutomationRead)
async def replace_automation_file(
    job_id: str,
    file: UploadFile = File(...),
    db: Session = Depends(get_db_session),
    current_user: User = Depends(get_current_user),
) -> Job:
    job = _get_user_job(db, current_user.id, job_id, is_admin=current_user.role == "admin")
    if job.data_source_type != "csv":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only uploaded CSV automations can replace their source file.",
        )

    new_path = await _save_upload(current_user.id, file)
    updated_params = dict(job.parameters_json)
    updated_params["sheet_path"] = new_path

    try:
        if job.template == "dynamic_recipe":
            from app.db.schemas import Recipe
            validated_params = Recipe.model_validate(updated_params)
        else:
            validated_params = get_template_definition(job.template).schema.model_validate(updated_params)
    except ValidationError as exc:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=exc.errors()) from exc

    sandbox_result = sandbox_test(validated_params, getattr(validated_params, "template", None))
    if not sandbox_result.passed:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Replacement CSV failed sandbox validation. {sandbox_result.message}",
        )

    job.data_source_path = new_path
    job.parameters_json = validated_params.model_dump()
    job.updated_at = datetime.now(UTC)
    db.commit()
    db.refresh(job)
    return job


@router.post("/{job_id}/run", response_model=RunJobResponse)
def run_automation(
    job_id: str,
    db: Session = Depends(get_db_session),
    current_user: User = Depends(get_current_user),
) -> RunJobResponse:
    job = _get_user_job(db, current_user.id, job_id, is_admin=current_user.role == "admin")
    start_manual_job(job.id)
    return RunJobResponse(
        job_id=job.id,
        status="queued",
        message="Automation execution started.",
    )


class DatasetQueryRequest(BaseModel):
    query: str

@router.post("/{job_id}/query")
def query_automation_dataset(
    job_id: str,
    payload: DatasetQueryRequest,
    db: Session = Depends(get_db_session),
    current_user: User = Depends(get_current_user),
):
    job = _get_user_job(db, current_user.id, job_id, is_admin=current_user.role == "admin")
    
    if not job.data_source_path:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This automation has no dataset attached."
        )

    try:
        if job.data_source_type == "google_sheets":
            from blocks.sources.read_google_sheet import execute as read_gsheet
            df = read_gsheet(job.data_source_path)
        else:
            from blocks.sources.read_csv import execute as read_csv
            df = read_csv(job.data_source_path)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to load dataset: {str(e)}"
        )

    # Call the LLM assistant
    response_data = answer_query(df, payload.query)
    return response_data



@router.patch("/{job_id}/pause", response_model=AutomationRead)
def pause_automation(
    job_id: str,
    db: Session = Depends(get_db_session),
    current_user: User = Depends(get_current_user),
) -> Job:
    job = _get_user_job(db, current_user.id, job_id, is_admin=current_user.role == "admin")
    scheduler_service.pause_job(job.id)
    job.status = "paused"
    job.next_run = scheduler_service.get_next_run(job.id)
    db.commit()
    db.refresh(job)
    return job


@router.patch("/{job_id}/resume", response_model=AutomationRead)
def resume_automation(
    job_id: str,
    db: Session = Depends(get_db_session),
    current_user: User = Depends(get_current_user),
) -> Job:
    job = _get_user_job(db, current_user.id, job_id, is_admin=current_user.role == "admin")
    scheduler_service.resume_job(job.id)
    job.status = "active"
    job.next_run = scheduler_service.get_next_run(job.id)
    db.commit()
    db.refresh(job)
    return job


@router.delete("/{job_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_automation(
    job_id: str,
    db: Session = Depends(get_db_session),
    current_user: User = Depends(get_current_user),
) -> Response:
    job = _get_user_job(db, current_user.id, job_id, is_admin=current_user.role == "admin")
    scheduler_service.remove_job(job.id)
    job.status = "deleted"
    job.deleted_at = datetime.now(UTC)
    job.next_run = None
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


def _get_user_job(db: Session, user_id: str, job_id: str, is_admin: bool = False) -> Job:
    query = select(Job).where(Job.id == job_id, Job.deleted_at.is_(None))
    # Admins can access any job; regular users only their own
    if not is_admin:
        query = query.where(Job.user_id == user_id)
    job = db.scalar(query)
    if job is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Automation not found.")
    return job


def _build_job_name(template_name: str, sentence: str) -> str:
    trimmed = sentence.strip().rstrip(".")
    if len(trimmed) <= 48:
        return trimmed
    return f"{template_name}: {trimmed[:45].strip()}..."


async def _save_upload(user_id: str, upload_file: UploadFile | None) -> str:
    if upload_file is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="CSV upload is required when no Google Sheets URL is provided.",
        )

    file_bytes = await upload_file.read()
    if len(file_bytes) > MAX_UPLOAD_SIZE_BYTES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="CSV file exceeds the 5 MB limit.",
        )
    if not upload_file.filename or not upload_file.filename.lower().endswith(".csv"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only CSV uploads are supported.",
        )

    settings.ensure_directories()
    user_upload_dir = settings.uploads_dir / user_id
    user_upload_dir.mkdir(parents=True, exist_ok=True)
    filename = f"{uuid4()}-{upload_file.filename}"
    target_path = user_upload_dir / filename
    target_path.write_bytes(file_bytes)
    return str(target_path.resolve())
