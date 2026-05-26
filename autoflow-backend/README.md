# AutoFlow Backend

FastAPI backend for the AutoFlow project described in the PRD. This service handles:

- user authentication with JWT
- automation creation from natural language
- template-based execution for three v1 automation types
- sandbox validation before job registration
- APScheduler-based recurring jobs
- execution logging and SSE streaming
- admin visibility over users, jobs, and logs

## Stack

- FastAPI
- SQLAlchemy + SQLite
- APScheduler
- Pydantic
- Passlib bcrypt
- PyJWT
- Cryptography (Fernet)

## Project Layout

```text
autoflow-backend/
|-- main.py
|-- app/
|   |-- api/
|   |-- auth/
|   |-- core/
|   |-- db/
|   |-- llm/
|   |-- sandbox/
|   |-- scheduler/
|   |-- security/
|   |-- sse/
|   `-- templates/
|-- uploads/
|-- storage/
`-- generated_reports/
```

## Quick Start

1. Create and activate a virtual environment.
2. Install dependencies:

```bash
pip install -r requirements.txt
```

3. Copy `.env.example` to `.env` and update secrets:

- `JWT_SECRET`
- `AUTOFLOW_ENC_KEY`
- optional LLM settings if you want OpenAI or Ollama instead of the stub extractor

4. Start the API:

```bash
uvicorn main:app --reload
```

On Windows, prefer this instead of plain `uvicorn` if you have multiple Python versions installed:

```bash
python -m uvicorn main:app --reload
```

Or use the helper script:

```powershell
.\run_backend.ps1
```

5. Open the docs:

```text
http://127.0.0.1:8000/docs
```

## Environment Notes

- Default database: system temp folder, typically `%TEMP%/autoflow/autoflow.db` on Windows
- If you want a fixed location, set `DATABASE_URL` explicitly in `.env`.
- Default LLM mode: `stub`
- Scheduler timezone: `Asia/Kolkata`
- Upload limit: 5 MB per CSV

## Implemented Endpoints

### Auth

- `POST /auth/register`
- `POST /auth/login`
- `GET /auth/me`

### Automations

- `POST /api/automations/create`
- `GET /api/automations`
- `GET /api/automations/{job_id}`
- `PATCH /api/automations/{job_id}/modify`
- `POST /api/automations/{job_id}/run`
- `PATCH /api/automations/{job_id}/pause`
- `PATCH /api/automations/{job_id}/resume`
- `DELETE /api/automations/{job_id}`

### Logs and Streaming

- `GET /api/logs/{job_id}`
- `GET /api/stream/{job_id}`

### Credentials

- `POST /api/credentials`
- `GET /api/credentials`
- `PUT /api/credentials/{credential_id}`
- `DELETE /api/credentials/{credential_id}`

### Admin

- `GET /admin/users`
- `GET /admin/automations`
- `GET /admin/logs`
- `PATCH /admin/users/{user_id}/suspend`
- `PATCH /admin/users/{user_id}/unsuspend`

## Current Behavior

- Natural-language extraction works immediately with the built-in stub parser.
- OpenAI and Ollama hooks are included, but require valid runtime configuration.
- Sandbox validation uses subprocess execution plus mock CSV files.
- Encrypted credential storage endpoints are available for service secrets.
- Overdue reminders can send by Telegram and/or SMTP email depending on the recipient columns present in the CSV.
- Low-stock alerts and weekly reports can send real SMTP email when SMTP settings are configured.

## Overdue Reminder Notes

- For overdue reminders, your CSV must contain `name`, `amount`, `due_date`, and at least one delivery column:
  - `telegram_chat_id` or `chat_id`
  - `email`, `email_address`, or `recipient_email`
- If both Telegram and email columns are present, the automation will send both.
- Telegram bots can only message users or groups that have already started the bot or added it to the group.
- Configure `TELEGRAM_BOT_TOKEN` in `.env` before running real reminder sends.
- Configure SMTP in `.env` before running real reminder emails.

## SMTP Email Notes

- Weekly reports, low-stock alerts, and overdue reminder emails now use SMTP for real delivery.
- Configure these in `.env`:
  - `SMTP_HOST`
  - `SMTP_PORT`
  - `SMTP_USERNAME`
  - `SMTP_PASSWORD`
  - `SMTP_FROM_EMAIL`
  - optional `SMTP_FROM_NAME`
- For Gmail, use `smtp.gmail.com`, port `587`, and an App Password instead of your normal Gmail password.
- Weekly reports are sent with the generated PDF or text fallback attached.

## Suggested Next Steps

- add Telegram credential storage in the database instead of env-only config
- add tests for auth, extraction, scheduling, and automation execution
- add migrations with Alembic
- add frontend credential health checks and test-send actions
