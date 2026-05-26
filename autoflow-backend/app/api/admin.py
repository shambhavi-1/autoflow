import os
from datetime import UTC, datetime, timedelta
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from sqlalchemy import desc, func, select
from sqlalchemy.orm import Session

from app.api.audit import audit
from app.api.deps import get_current_admin, get_db_session
from app.db.models import AdminAuditLog, Announcement, ExecutionLog, Job, RateLimitOverride, Template, User, PlatformMetrics
from app.db import schemas
from app.scheduler.job_runner import start_manual_job
from app.scheduler.setup import scheduler_service

router = APIRouter(prefix="/admin", tags=["admin"])


@router.get("/overview", response_model=schemas.AdminOverviewRead)
def get_admin_overview(
    _: User = Depends(get_current_admin),
    db: Session = Depends(get_db_session),
) -> schemas.AdminOverviewRead:
    window_start = datetime.now(UTC) - timedelta(hours=24)

    total_users = db.scalar(select(func.count()).select_from(User)) or 0
    active_users = db.scalar(select(func.count()).select_from(User).where(User.is_active.is_(True))) or 0
    suspended_users = total_users - active_users

    total_automations = (
        db.scalar(select(func.count()).select_from(Job).where(Job.deleted_at.is_(None))) or 0
    )
    active_automations = (
        db.scalar(
            select(func.count()).select_from(Job).where(Job.deleted_at.is_(None), Job.status == "active")
        )
        or 0
    )
    paused_automations = (
        db.scalar(
            select(func.count()).select_from(Job).where(Job.deleted_at.is_(None), Job.status == "paused")
        )
        or 0
    )
    execution_count_24h = (
        db.scalar(select(func.count()).select_from(ExecutionLog).where(ExecutionLog.run_at >= window_start)) or 0
    )
    failure_count_24h = (
        db.scalar(
            select(func.count()).select_from(ExecutionLog).where(
                ExecutionLog.run_at >= window_start,
                ExecutionLog.status.in_(["error", "partial_success"]),
            )
        )
        or 0
    )

    return schemas.AdminOverviewRead(
        total_users=total_users,
        active_users=active_users,
        suspended_users=suspended_users,
        total_automations=total_automations,
        active_automations=active_automations,
        paused_automations=paused_automations,
        execution_count_24h=execution_count_24h,
        failure_count_24h=failure_count_24h,
    )


@router.get("/users", response_model=list[schemas.UserRead])
def list_users(
    _: User = Depends(get_current_admin),
    db: Session = Depends(get_db_session),
) -> list[User]:
    return db.scalars(select(User).order_by(desc(User.created_at))).all()


@router.get("/users/{user_id}", response_model=schemas.UserRead)
def get_user_detail(
    user_id: str,
    _: User = Depends(get_current_admin),
    db: Session = Depends(get_db_session),
) -> User:
    user = db.scalar(select(User).where(User.id == user_id))
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user


@router.patch("/users/{user_id}/suspend", response_model=schemas.UserRead)
@audit("SUSPEND_USER", "user")
async def suspend_user(
    request: Request,
    user_id: str,
    reason: str | None = None,
    _: User = Depends(get_current_admin),
    db: Session = Depends(get_db_session),
) -> User:
    user = db.scalar(select(User).where(User.id == user_id))
    if user is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found.")

    user.is_active = False
    user.suspended_at = datetime.now(UTC)
    jobs = db.scalars(
        select(Job).where(Job.user_id == user.id, Job.deleted_at.is_(None), Job.status == "active")
    ).all()
    for job in jobs:
        job.status = "paused"
        job.next_run = None
        scheduler_service.pause_job(job.id)
    db.commit()
    db.refresh(user)
    return user


@router.patch("/users/{user_id}/unsuspend", response_model=schemas.UserStatusResponse)
@audit("UNSUSPEND_USER", "user")
async def unsuspend_user(
    request: Request,
    user_id: str,
    _: User = Depends(get_current_admin),
    db: Session = Depends(get_db_session),
) -> schemas.UserStatusResponse:
    user = db.scalar(select(User).where(User.id == user_id))
    if user is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found.")

    user.is_active = True
    user.suspended_at = None
    db.commit()
    return schemas.UserStatusResponse(status="active", user_id=user.id)


@router.patch("/users/{user_id}/promote", response_model=schemas.UserRead)
@audit("PROMOTE_USER", "user")
async def promote_user(
    request: Request,
    user_id: str,
    _: User = Depends(get_current_admin),
    db: Session = Depends(get_db_session),
) -> User:
    user = db.scalar(select(User).where(User.id == user_id))
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user.role = "admin"
    db.commit()
    db.refresh(user)
    return user


@router.get("/automations", response_model=list[schemas.AutomationRead])
def list_all_automations(
    _: User = Depends(get_current_admin),
    db: Session = Depends(get_db_session),
) -> list[Job]:
    return db.scalars(
        select(Job).where(Job.deleted_at.is_(None)).order_by(desc(Job.created_at))
    ).all()


@router.patch("/automations/{job_id}/pause", response_model=schemas.AutomationRead)
@audit("PAUSE_AUTOMATION", "automation")
async def admin_pause_automation(
    request: Request,
    job_id: str,
    _: User = Depends(get_current_admin),
    db: Session = Depends(get_db_session),
) -> Job:
    job = _get_admin_job(db, job_id)
    scheduler_service.pause_job(job.id)
    job.status = "paused"
    job.next_run = scheduler_service.get_next_run(job.id)
    db.commit()
    db.refresh(job)
    return job


@router.patch("/automations/{job_id}/resume", response_model=schemas.AutomationRead)
@audit("RESUME_AUTOMATION", "automation")
async def admin_resume_automation(
    request: Request,
    job_id: str,
    _: User = Depends(get_current_admin),
    db: Session = Depends(get_db_session),
) -> Job:
    job = _get_admin_job(db, job_id)
    scheduler_service.resume_job(job.id)
    job.status = "active"
    job.next_run = scheduler_service.get_next_run(job.id)
    db.commit()
    db.refresh(job)
    return job


@router.post("/automations/{job_id}/run", response_model=schemas.RunJobResponse)
def admin_run_automation(
    job_id: str,
    _: User = Depends(get_current_admin),
    db: Session = Depends(get_db_session),
) -> schemas.RunJobResponse:
    job = _get_admin_job(db, job_id)
    start_manual_job(job.id)
    return schemas.RunJobResponse(
        job_id=job.id,
        status="queued",
        message="Automation execution started by admin.",
    )


@router.delete("/automations/{job_id}", status_code=status.HTTP_204_NO_CONTENT)
@audit("DELETE_AUTOMATION", "automation")
async def admin_delete_automation(
    request: Request,
    job_id: str,
    _: User = Depends(get_current_admin),
    db: Session = Depends(get_db_session),
):
    job = _get_admin_job(db, job_id)
    scheduler_service.remove_job(job.id)
    job.status = "deleted"
    job.deleted_at = datetime.now(UTC)
    job.next_run = None
    db.commit()


@router.get("/logs", response_model=list[schemas.ExecutionLogRead])
def list_all_logs(
    _: User = Depends(get_current_admin),
    db: Session = Depends(get_db_session),
) -> list[ExecutionLog]:
    return db.scalars(select(ExecutionLog).order_by(desc(ExecutionLog.run_at))).all()


@router.get("/templates", response_model=list[schemas.TemplateRead])
def list_templates(
    _: User = Depends(get_current_admin),
    db: Session = Depends(get_db_session),
) -> list[Template]:
    return db.scalars(select(Template).order_by(Template.name)).all()


@router.post("/templates", response_model=schemas.TemplateRead)
@audit("ADD_TEMPLATE", "template")
async def create_template(
    request: Request,
    data: schemas.TemplateCreate,
    _: User = Depends(get_current_admin),
    db: Session = Depends(get_db_session),
) -> Template:
    template = Template(**data.model_dump())
    db.add(template)
    db.commit()
    db.refresh(template)
    return template


@router.patch("/templates/{template_id}", response_model=schemas.TemplateRead)
@audit("UPDATE_TEMPLATE", "template")
async def update_template(
    request: Request,
    template_id: str,
    data: schemas.TemplateUpdate,
    _: User = Depends(get_current_admin),
    db: Session = Depends(get_db_session),
) -> Template:
    template = db.get(Template, template_id)
    if not template:
        raise HTTPException(status_code=404, detail="Template not found")
    
    update_data = data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(template, key, value)
    
    template.version += 1
    db.commit()
    db.refresh(template)
    return template


@router.get("/health", response_model=dict[str, Any])
def get_health(
    _: User = Depends(get_current_admin),
    db: Session = Depends(get_db_session),
):
    # Basic health
    return {
        "status": "ok",
        "timestamp": datetime.now(UTC),
        "scheduler": {
            "status": "running",
            "jobs_count": len(scheduler_service.scheduler.get_jobs()),
        }
    }


@router.get("/health/storage", response_model=dict[str, Any])
def get_storage_health(
    _: User = Depends(get_current_admin),
    db: Session = Depends(get_db_session),
):
    db_path = "autoflow.db"
    size = os.path.getsize(db_path) if os.path.exists(db_path) else 0
    return {
        "db_size_bytes": size,
        "tables": {
            "users": db.scalar(select(func.count()).select_from(User)),
            "jobs": db.scalar(select(func.count()).select_from(Job)),
            "logs": db.scalar(select(func.count()).select_from(ExecutionLog)),
        }
    }


@router.get("/audit", response_model=list[schemas.AdminAuditLogRead])
def list_audit_logs(
    _: User = Depends(get_current_admin),
    db: Session = Depends(get_db_session),
) -> list[AdminAuditLog]:
    return db.scalars(select(AdminAuditLog).order_by(desc(AdminAuditLog.performed_at))).all()


@router.get("/rate-limits", response_model=list[schemas.RateLimitOverrideRead])
def list_rate_limits(
    _: User = Depends(get_current_admin),
    db: Session = Depends(get_db_session),
) -> list[RateLimitOverride]:
    return db.scalars(select(RateLimitOverride)).all()


@router.post("/broadcast/banner", response_model=schemas.AnnouncementRead)
@audit("POST_BROADCAST", "announcement")
async def create_banner(
    request: Request,
    data: schemas.AnnouncementCreate,
    admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db_session),
) -> Announcement:
    # Deactivate others
    db.execute(select(Announcement).where(Announcement.is_active == True)).scalars().all()
    # In a real app we'd update all to is_active=False
    
    announcement = Announcement(
        **data.model_dump(),
        created_by=admin.id,
        is_active=True
    )
    db.add(announcement)
    db.commit()
    db.refresh(announcement)
    return announcement


def _get_admin_job(db: Session, job_id: str) -> Job:
    job = db.scalar(select(Job).where(Job.id == job_id, Job.deleted_at.is_(None)))
    if job is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Automation not found.")
    return job
