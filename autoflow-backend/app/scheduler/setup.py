from __future__ import annotations

from apscheduler.executors.pool import ThreadPoolExecutor as APSchedulerThreadPoolExecutor
from apscheduler.jobstores.sqlalchemy import SQLAlchemyJobStore
from apscheduler.schedulers.background import BackgroundScheduler
from apscheduler.triggers.cron import CronTrigger
from apscheduler.triggers.interval import IntervalTrigger
from sqlalchemy import select

from app.core.config import settings
from app.db.database import SessionLocal
from app.db.models import Job, User
from app.db.schemas import ScheduleConfig
from app.scheduler.job_runner import run_scheduled_job


class SchedulerService:
    def __init__(self) -> None:
        self.scheduler = BackgroundScheduler(
            jobstores={"default": SQLAlchemyJobStore(url=settings.database_url)},
            executors={"default": APSchedulerThreadPoolExecutor(max_workers=10)},
            job_defaults={"coalesce": False, "max_instances": 1, "misfire_grace_time": 300},
            timezone=settings.scheduler_timezone,
        )
        self._started = False

    def start(self) -> None:
        if not self._started:
            self.scheduler.start()
            self._started = True

    def shutdown(self) -> None:
        if self._started:
            self.scheduler.shutdown(wait=False)
            self._started = False

    def bootstrap_from_database(self) -> None:
        with SessionLocal() as db:
            automations = db.scalars(
                select(Job)
                .join(User)
                .where(Job.deleted_at.is_(None), Job.status.in_(["active", "paused"]), User.is_active.is_(True))
            ).all()
            for automation in automations:
                self.add_or_update_job(automation)
                if automation.status == "paused":
                    self.pause_job(automation.id)
            db.commit()

    def build_trigger(self, schedule: dict):
        normalized = ScheduleConfig.model_validate(schedule)
        if normalized.type == "interval":
            return IntervalTrigger(
                minutes=normalized.interval_minutes or 1440,
                timezone=settings.scheduler_timezone,
            )
        return CronTrigger(
            day_of_week=normalized.day_of_week,
            day=normalized.day_of_month,
            month=normalized.month,
            hour=normalized.hour,
            minute=normalized.minute,
            timezone=settings.scheduler_timezone,
        )

    def to_cron_expression(self, schedule: dict) -> str:
        normalized = ScheduleConfig.model_validate(schedule)
        if normalized.type == "interval":
            return f"*/{normalized.interval_minutes or 1440} * * * *"
        return (
            f"{normalized.minute} {normalized.hour} "
            f"{normalized.day_of_month or '*'} {normalized.month or '*'} {normalized.day_of_week or '*'}"
        )

    def add_or_update_job(self, automation: Job):
        self.scheduler.add_job(
            run_scheduled_job,
            trigger=self.build_trigger(automation.parameters_json["schedule"]),
            args=[automation.id],
            id=automation.id,
            replace_existing=True,
            coalesce=False,
            max_instances=1,
            misfire_grace_time=300,
        )
        job = self.scheduler.get_job(automation.id)
        automation.scheduler_job_id = automation.id
        automation.cron_expression = self.to_cron_expression(automation.parameters_json["schedule"])
        automation.next_run = job.next_run_time if job else None
        return job

    def pause_job(self, job_id: str) -> None:
        if self.scheduler.get_job(job_id):
            self.scheduler.pause_job(job_id)

    def resume_job(self, job_id: str):
        if self.scheduler.get_job(job_id):
            self.scheduler.resume_job(job_id)
        return self.scheduler.get_job(job_id)

    def remove_job(self, job_id: str) -> None:
        if self.scheduler.get_job(job_id):
            self.scheduler.remove_job(job_id)

    def get_next_run(self, job_id: str):
        job = self.scheduler.get_job(job_id)
        return job.next_run_time if job else None


scheduler_service = SchedulerService()
