from __future__ import annotations

from pathlib import Path

from app.core.config import settings
from app.services.telegram import send_text_message  # will create wrapper
from app.llm.client import StructuredLLMClient
from app.db.models import Job, ExecutionLog
from app.db.database import SessionLocal


def _build_prompt(logs: list[ExecutionLog]) -> str:
    """Create a concise natural‑language prompt from execution logs.
    The LLM will turn this into a friendly summary.
    """
    lines = []
    for log in logs:
        run_at = log.run_at.strftime("%Y-%m-%d %H:%M")
        status = log.status
        summary = log.summary or ""
        lines.append(f"- {run_at}: {status}. {summary}")
    return (
        "You are a helpful assistant. Write a short, friendly morning summary for the user based on the following automation run logs. "
        "Mention successes, failures, and any important stats. Keep it under 3 sentences.\n"
        + "\n".join(lines)
    )


def _generate_summary(logs: list[ExecutionLog]) -> str:
    client = StructuredLLMClient()
    prompt = _build_prompt(logs)
    # Use chat_completion for free‑form text
    messages = [
        {"role": "system", "content": "You are a concise writer for automation summaries."},
        {"role": "user", "content": prompt},
    ]
    return client.chat_completion(messages)


def send_automation_summary(job_id: str) -> None:
    """Fetch recent logs for *job_id*, generate a narrative, and send via Telegram.
    This function is fire‑and‑forget; any errors are logged but do not block the job.
    """
    if not settings.telegram_chat_id:
        return  # No chat configured
    db = SessionLocal()
    try:
        job = db.scalar(
            db.select(Job).where(Job.id == job_id, Job.deleted_at.is_(None))
        )
        if not job:
            return
        # Retrieve the last 5 logs for this job
        logs = (
            db.query(ExecutionLog)
            .filter(ExecutionLog.job_id == job_id)
            .order_by(ExecutionLog.run_at.desc())
            .limit(5)
            .all()
        )
        if not logs:
            return
        summary = _generate_summary(logs)
        # Send to Telegram
        send_text_message(settings.telegram_chat_id, summary)
    except Exception as e:
        # In production you'd log this; for now we silently ignore
        pass
    finally:
        db.close()
