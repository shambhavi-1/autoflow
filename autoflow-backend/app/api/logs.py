from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import StreamingResponse
from sqlalchemy import desc, select
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_db_session
from app.db.models import ExecutionLog, Job, User
from app.db.schemas import ExecutionLogRead
from app.sse.streamer import event_broker

from datetime import timedelta, datetime, UTC

router = APIRouter(prefix="/api", tags=["logs"])


@router.get("/logs", response_model=list[ExecutionLogRead])
def get_all_logs(
    db: Session = Depends(get_db_session),
    current_user: User = Depends(get_current_user),
) -> list[ExecutionLog]:
    thirty_days_ago = datetime.now(UTC) - timedelta(days=30)
    return db.scalars(
        select(ExecutionLog)
        .where(
            ExecutionLog.user_id == current_user.id,
            ExecutionLog.run_at >= thirty_days_ago
        )
        .order_by(desc(ExecutionLog.run_at))
    ).all()


@router.get("/logs/{job_id}", response_model=list[ExecutionLogRead])
def get_job_logs(
    job_id: str,
    db: Session = Depends(get_db_session),
    current_user: User = Depends(get_current_user),
) -> list[ExecutionLog]:
    _ensure_job_access(db, current_user, job_id)
    return db.scalars(
        select(ExecutionLog)
        .where(ExecutionLog.job_id == job_id)
        .order_by(desc(ExecutionLog.run_at))
    ).all()


@router.get("/stream/{job_id}")
def stream_job_logs(
    job_id: str,
    db: Session = Depends(get_db_session),
    current_user: User = Depends(get_current_user),
) -> StreamingResponse:
    _ensure_job_access(db, current_user, job_id)
    return StreamingResponse(
        event_broker.stream(job_id),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )


def _ensure_job_access(db: Session, current_user: User, job_id: str) -> None:
    filters = [Job.id == job_id, Job.deleted_at.is_(None)]
    if current_user.role != "admin":
        filters.append(Job.user_id == current_user.id)
    job = db.scalar(select(Job).where(*filters))
    if job is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Automation not found.")
