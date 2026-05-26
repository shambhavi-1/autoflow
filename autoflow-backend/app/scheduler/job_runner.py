from __future__ import annotations

import threading
from datetime import UTC, datetime
from time import perf_counter

from sqlalchemy import select

from app.db.database import SessionLocal
from app.db.models import ExecutionLog, Job, User
from app.db.schemas import validate_automation_params
from app.sse.streamer import event_broker
from app.templates.registry import execute_template
from app.services.notification import send_automation_summary
import asyncio


def run_scheduled_job(job_id: str) -> None:
    execute_job(job_id, triggered_by="schedule")


def start_manual_job(job_id: str) -> None:
    thread = threading.Thread(
        target=execute_job,
        args=(job_id, "manual"),
        daemon=True,
        name=f"autoflow-job-{job_id}",
    )
    thread.start()


def execute_job(job_id: str, triggered_by: str) -> None:
    from app.scheduler.setup import scheduler_service

    started_at = perf_counter()
    db = SessionLocal()
    job: Job | None = None
    log_lines: list[str] = []

    def emit(message: str, event: str = "message") -> None:
        log_lines.append(message)
        event_broker.publish(job_id, message, event=event)

    try:
        job = db.scalar(select(Job).where(Job.id == job_id, Job.deleted_at.is_(None)))
        if job is None:
            event_broker.publish(job_id, "Automation not found.", event="error")
            event_broker.publish_complete(job_id, "Execution aborted.")
            return

        user = db.scalar(select(User).where(User.id == job.user_id))
        if user is None or not user.is_active:
            emit("User is suspended. Job execution skipped.", event="warning")
            event_broker.publish_complete(job_id, "Execution skipped.")
            return
        if job.status != "active":
            emit("Job is paused or inactive. Execution skipped.", event="warning")
            event_broker.publish_complete(job_id, "Execution skipped.")
            return

        params = validate_automation_params(job.parameters_json)
        emit(f"Starting {job.name} execution.")
        result = execute_template(
            params,
            user_id=job.user_id,
            data_path=job.data_source_path,
            sandbox_mode=False,
            log=emit,
        )
        duration_ms = int((perf_counter() - started_at) * 1000)
        completed_at = datetime.now(UTC)
        job.last_run = completed_at
        job.next_run = scheduler_service.get_next_run(job_id)
        execution_log = ExecutionLog(
            job_id=job.id,
            user_id=job.user_id,
            run_at=completed_at,
            sent_count=result.sent_count,
            skipped_count=result.skipped_count,
            error_count=result.error_count,
            duration_ms=duration_ms,
            status="success" if result.error_count == 0 else "partial_success",
            triggered_by=triggered_by,
            summary=result.summary,
            log_text="\n".join(log_lines),
        )
        db.add(execution_log)
        db.commit()
        # Fire-and-forget sending summary via Telegram
        asyncio.create_task(send_automation_summary(job.id))
        emit(result.summary)
        event_broker.publish_complete(job_id, result.summary)
    except Exception as exc:
        duration_ms = int((perf_counter() - started_at) * 1000)
        completed_at = datetime.now(UTC)
        message = f"Execution failed: {exc}"
        event_broker.publish(job_id, message, event="error")
        if job is not None:
            job.last_run = completed_at
            job.next_run = scheduler_service.get_next_run(job_id)
            db.add(
                ExecutionLog(
                    job_id=job.id,
                    user_id=job.user_id,
                    run_at=completed_at,
                    sent_count=0,
                    skipped_count=0,
                    error_count=1,
                    duration_ms=duration_ms,
                    status="error",
                    triggered_by=triggered_by,
                    summary=message,
                    log_text="\n".join(log_lines + [message]),
                )
            )
            db.commit()
        event_broker.publish_complete(job_id, "Execution failed.")
    finally:
        db.close()
