# AutoFlow — Backend & Database PRD
> **Version:** 1.0 | **Stack:** FastAPI · SQLite/PostgreSQL · APScheduler · Python 3.11+
> **Status:** Final Year Engineering Project — Implementation Ready

---

## Table of Contents

1. [System Overview](#1-system-overview)
2. [Technology Stack](#2-technology-stack)
3. [Project Folder Structure](#3-project-folder-structure)
4. [Authentication & OAuth](#4-authentication--oauth)
5. [API Design — All Endpoints](#5-api-design--all-endpoints)
6. [Database Schema](#6-database-schema)
7. [Building Blocks Engine](#7-building-blocks-engine)
8. [Recipe Engine](#8-recipe-engine)
9. [Dry Run System](#9-dry-run-system)
10. [Scheduler Design](#10-scheduler-design)
11. [Live Log Streaming (SSE)](#11-live-log-streaming-sse)
12. [Credential Encryption](#12-credential-encryption)
13. [Error Handling Strategy](#13-error-handling-strategy)
14. [Rate Limiting](#14-rate-limiting)
15. [Security Considerations](#15-security-considerations)
16. [Deployment Plan](#16-deployment-plan)

---

## 1. System Overview

AutoFlow's backend is a **FastAPI application** that coordinates four independent systems:

```
User Chat Message
      ↓
 Conversation API  →  LLM (Groq/OpenAI)  →  Recipe JSON
      ↓
 Recipe Validator  →  Pydantic Schema Check
      ↓
 Dry Run Engine    →  Real data, intercepted actions
      ↓
 User confirms     →  Live execution registered
      ↓
 APScheduler       →  Runs on cron schedule forever
      ↓
 SSE Stream        →  Live logs to frontend
```

**Core design principle:** The AI layer and execution layer are completely separate. The LLM never executes code. The execution engine never calls the LLM. They communicate only through a validated JSON recipe.

---

## 2. Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| Web framework | FastAPI 0.110+ | API routes, middleware, dependency injection |
| Language | Python 3.11+ | All backend logic |
| Database | SQLite (dev) / PostgreSQL (prod) | Users, jobs, logs, credentials |
| ORM | SQLAlchemy 2.0 | Database models and queries |
| Migrations | Alembic | Schema version control |
| Scheduler | APScheduler 3.10 | Cron job management with persistence |
| Auth — JWT | python-jose + passlib | Token signing and password hashing |
| Auth — OAuth | Authlib | Google and GitHub OAuth flows |
| Encryption | cryptography (Fernet) | Credential encryption at rest |
| HTTP client | httpx | Async calls to LLM APIs |
| Live streaming | sse-starlette | Server-sent events for live logs |
| Data processing | pandas 2.0 | CSV/Sheet reading and filtering |
| WhatsApp | twilio | WhatsApp message delivery |
| Email | smtplib + email | SMTP email delivery |
| PDF | ReportLab | PDF generation |
| Google Sheets | gspread | Sheet reading via API |
| Validation | pydantic v2 | All input/output schema validation |
| Testing | pytest + httpx | Unit and integration tests |

---

## 3. Project Folder Structure

```
autoflow-backend/
│
├── main.py                          # FastAPI app entry point
├── config.py                        # All env vars and settings
├── requirements.txt
│
├── auth/
│   ├── __init__.py
│   ├── routes.py                    # /auth/* endpoints
│   ├── oauth.py                     # Google + GitHub OAuth handlers
│   ├── jwt_utils.py                 # create_token, decode_token
│   ├── dependencies.py              # get_current_user, get_admin_user
│   └── password.py                  # bcrypt hash + verify
│
├── api/
│   ├── __init__.py
│   ├── chat.py                      # /api/chat — conversational endpoint
│   ├── automations.py               # /api/automations — CRUD
│   ├── logs.py                      # /api/logs — execution history
│   ├── credentials.py               # /api/credentials — store/delete
│   ├── files.py                     # /api/files — upload handling
│   └── admin.py                     # /admin/* — admin-only routes
│
├── llm/
│   ├── __init__.py
│   ├── client.py                    # Groq/OpenAI API wrapper
│   ├── prompts.py                   # System prompt builder from registry
│   ├── conversation.py              # Multi-turn conversation handler
│   └── recipe_parser.py             # Extract and validate READY: JSON
│
├── engine/
│   ├── __init__.py
│   ├── registry.py                  # BLOCK_REGISTRY — all available blocks
│   ├── runner.py                    # Recipe executor (dry_run flag)
│   ├── dry_run.py                   # Dry run orchestrator
│   └── scheduler.py                 # APScheduler setup and job registration
│
├── blocks/
│   ├── sources/
│   │   ├── read_csv.py
│   │   ├── read_google_sheet.py
│   │   └── read_sqlite.py
│   ├── filters/
│   │   ├── filter_by_days_overdue.py
│   │   ├── filter_by_value_below.py
│   │   ├── filter_by_status.py
│   │   └── filter_by_column_match.py
│   ├── actions/
│   │   ├── send_whatsapp.py
│   │   ├── send_email.py
│   │   ├── generate_pdf.py
│   │   └── write_to_sheet.py
│   └── outputs/
│       └── write_log.py
│
├── db/
│   ├── __init__.py
│   ├── database.py                  # SQLAlchemy engine + session
│   ├── models.py                    # All ORM models
│   └── migrations/                  # Alembic migration files
│
├── security/
│   ├── __init__.py
│   └── encryption.py                # encrypt_credential, decrypt_credential
│
├── sse/
│   ├── __init__.py
│   └── streamer.py                  # SSE queue per job_id
│
├── schemas/
│   ├── __init__.py
│   ├── auth.py                      # Auth request/response schemas
│   ├── chat.py                      # Chat message schemas
│   ├── automation.py                # Automation schemas
│   ├── recipe.py                    # Recipe + step validation schemas
│   └── logs.py                      # Log schemas
│
└── tests/
    ├── test_auth.py
    ├── test_chat.py
    ├── test_engine.py
    └── test_blocks.py
```

---

## 4. Authentication & OAuth

### 4.1 Authentication Strategy

AutoFlow supports three authentication methods:

1. **Email + Password** — traditional registration with bcrypt-hashed passwords
2. **Google OAuth** — sign in with Google account
3. **GitHub OAuth** — sign in with GitHub account

All three methods result in the same JWT token being issued. The frontend stores this token and sends it with every request.

### 4.2 JWT Structure

```json
{
  "sub": "user_id_uuid",
  "email": "user@example.com",
  "role": "user",
  "provider": "google",
  "exp": 1720000000
}
```

Token expiry: **24 hours** for regular users, **8 hours** for admin accounts.

### 4.3 Email + Password Flow

```
POST /auth/register
Body: { email, password, full_name }
      ↓
Validate email format + password strength (min 8 chars)
      ↓
Check email not already registered
      ↓
Hash password with bcrypt (cost=12)
      ↓
Create user record in DB (role=user, provider=email)
      ↓
Return: { access_token, token_type: "bearer", user: { id, email, full_name } }
```

```
POST /auth/login
Body: { email, password }
      ↓
Find user by email
      ↓
Verify bcrypt hash
      ↓
If user is suspended → 403
      ↓
Return: { access_token, token_type: "bearer", user: {...} }
```

### 4.4 Google OAuth Flow

```python
# auth/oauth.py

from authlib.integrations.starlette_client import OAuth
from config import settings

oauth = OAuth()
oauth.register(
    name="google",
    client_id=settings.GOOGLE_CLIENT_ID,
    client_secret=settings.GOOGLE_CLIENT_SECRET,
    server_metadata_url="https://accounts.google.com/.well-known/openid-configuration",
    client_kwargs={"scope": "openid email profile"}
)
```

**OAuth Flow Steps:**

```
1. Frontend calls GET /auth/google
         ↓
2. Backend redirects to Google OAuth consent screen
         ↓
3. User approves → Google redirects to /auth/google/callback?code=xxx
         ↓
4. Backend exchanges code for Google access token
         ↓
5. Backend fetches user profile from Google (email, name, picture)
         ↓
6. Check if user exists in DB by email:
   - EXISTS → update last_login, return JWT
   - NOT EXISTS → create user (provider=google, no password), return JWT
         ↓
7. Redirect frontend to /dashboard?token=xxx
         ↓
8. Frontend stores token in memory (not localStorage)
```

### 4.5 GitHub OAuth Flow

Identical pattern to Google OAuth:

```
GET /auth/github          → redirects to GitHub
GET /auth/github/callback → exchanges code, creates/finds user, returns JWT
```

### 4.6 OAuth Environment Variables

```bash
# .env
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret
JWT_SECRET=your_random_256_bit_secret
AUTOFLOW_ENC_KEY=your_fernet_key
GROQ_API_KEY=your_groq_api_key
DATABASE_URL=sqlite:///./autoflow.db
```

### 4.7 Auth Endpoints — Complete List

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Email + password registration |
| POST | `/auth/login` | Email + password login |
| GET | `/auth/google` | Redirect to Google OAuth |
| GET | `/auth/google/callback` | Google OAuth callback |
| GET | `/auth/github` | Redirect to GitHub OAuth |
| GET | `/auth/github/callback` | GitHub OAuth callback |
| GET | `/auth/me` | Get current user profile |
| POST | `/auth/refresh` | Refresh JWT token |
| POST | `/auth/logout` | Invalidate token (client-side) |
| POST | `/auth/forgot-password` | Send password reset email |
| POST | `/auth/reset-password` | Reset password with token |

### 4.8 Auth Dependency

```python
# auth/dependencies.py

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from auth.jwt_utils import decode_token
from db.database import get_db

security = HTTPBearer()

async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db = Depends(get_db)
):
    token = credentials.credentials
    payload = decode_token(token)           # raises 401 if invalid/expired
    user = db.query(User).filter(
        User.id == payload["sub"],
        User.is_active == True
    ).first()
    if not user:
        raise HTTPException(status_code=401, detail="User not found or suspended")
    return user

async def get_admin_user(user = Depends(get_current_user)):
    if user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return user
```

---

## 5. API Design — All Endpoints

### 5.1 Chat Endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/chat` | JWT | Send message, get reply or trigger automation creation |
| DELETE | `/api/chat/session` | JWT | Clear conversation history (client handles, but backend can reset state) |

**POST /api/chat — Request:**
```json
{
  "messages": [
    { "role": "user", "content": "I want to send payment reminders" },
    { "role": "assistant", "content": "How many days overdue before sending?" },
    { "role": "user", "content": "More than 7 days" }
  ],
  "file_id": "uuid-of-uploaded-file",
  "session_id": "optional-session-uuid"
}
```

**POST /api/chat — Response (conversation continues):**
```json
{
  "type": "message",
  "content": "Should I send via WhatsApp or Email?",
  "session_id": "uuid"
}
```

**POST /api/chat — Response (dry run preview):**
```json
{
  "type": "dry_run_preview",
  "recipe": { ... },
  "preview": {
    "total_rows": 47,
    "affected_rows": 12,
    "sample_actions": [
      { "to": "+919876543210", "message": "Hi Ravi, your ₹4500 is overdue" },
      { "to": "+918765432109", "message": "Hi Meena, your ₹1200 is overdue" }
    ],
    "skipped": 35
  },
  "session_id": "uuid"
}
```

**POST /api/chat — Response (automation created after user confirms):**
```json
{
  "type": "automation_created",
  "job_id": "uuid",
  "name": "Overdue Payment Reminder",
  "next_run": "2026-05-19T09:00:00Z",
  "summary": "Will send WhatsApp to overdue customers every Monday at 9am"
}
```

### 5.2 File Upload Endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/files/upload` | JWT | Upload CSV file, returns file_id |
| GET | `/api/files/{file_id}/preview` | JWT | Preview first 5 rows + column names |
| DELETE | `/api/files/{file_id}` | JWT | Delete uploaded file |

**POST /api/files/upload — Request:**
```
Content-Type: multipart/form-data
file: (binary CSV data)
```

**POST /api/files/upload — Response:**
```json
{
  "file_id": "uuid",
  "filename": "customers.csv",
  "rows": 47,
  "columns": ["name", "phone", "amount", "due_date", "payment_status"],
  "uploaded_at": "2026-05-12T10:30:00Z"
}
```

### 5.3 Automation Endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/automations` | JWT | List user's automations |
| GET | `/api/automations/{job_id}` | JWT | Get automation detail |
| POST | `/api/automations/{job_id}/confirm` | JWT | Confirm and deploy after dry run |
| POST | `/api/automations/{job_id}/run` | JWT | Trigger manual run now |
| PATCH | `/api/automations/{job_id}/pause` | JWT | Pause scheduled job |
| PATCH | `/api/automations/{job_id}/resume` | JWT | Resume paused job |
| DELETE | `/api/automations/{job_id}` | JWT | Delete automation |
| POST | `/api/automations/{job_id}/modify` | JWT | Modify via natural language |

### 5.4 Credentials Endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/credentials` | JWT | Store encrypted credential |
| GET | `/api/credentials` | JWT | List credential keys (no values) |
| DELETE | `/api/credentials/{service}` | JWT | Delete a credential |

**POST /api/credentials — Request:**
```json
{
  "service": "twilio",
  "values": {
    "sid": "ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
    "token": "your_auth_token",
    "from_number": "+14155238886"
  }
}
```

### 5.5 Logs Endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/logs/{job_id}` | JWT | List execution logs for a job |
| GET | `/api/logs/{job_id}/stream` | JWT | SSE stream for live logs |
| GET | `/api/logs/{job_id}/{log_id}` | JWT | Full log detail |

### 5.6 Admin Endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/admin/users` | Admin JWT | All users with search/filter |
| GET | `/admin/users/{id}` | Admin JWT | User detail |
| PATCH | `/admin/users/{id}/suspend` | Admin JWT | Suspend user |
| DELETE | `/admin/users/{id}` | Admin JWT | Delete user |
| GET | `/admin/automations` | Admin JWT | All automations across platform |
| GET | `/admin/logs` | Admin JWT | All logs across platform |
| GET | `/admin/health` | Admin JWT | System health metrics |
| GET | `/admin/audit` | Admin JWT | Admin audit trail |

---

## 6. Database Schema

### 6.1 users Table

```sql
CREATE TABLE users (
    id              TEXT PRIMARY KEY,          -- UUID
    email           TEXT UNIQUE NOT NULL,
    full_name       TEXT,
    hashed_password TEXT,                      -- NULL for OAuth users
    provider        TEXT DEFAULT 'email',      -- email | google | github
    provider_id     TEXT,                      -- OAuth provider's user ID
    avatar_url      TEXT,                      -- From OAuth profile
    role            TEXT DEFAULT 'user',       -- user | admin
    is_active       BOOLEAN DEFAULT TRUE,
    created_at      DATETIME DEFAULT CURRENT_TIMESTAMP,
    last_login      DATETIME
);
```

### 6.2 files Table

```sql
CREATE TABLE files (
    id          TEXT PRIMARY KEY,              -- UUID
    user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    filename    TEXT NOT NULL,
    file_path   TEXT NOT NULL,                 -- Stored on disk, user-scoped directory
    row_count   INTEGER,
    columns     TEXT,                          -- JSON array of column names
    size_bytes  INTEGER,
    uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### 6.3 automations Table

```sql
CREATE TABLE automations (
    id              TEXT PRIMARY KEY,          -- UUID = job_id
    user_id         TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name            TEXT NOT NULL,
    recipe          TEXT NOT NULL,             -- Full JSON recipe
    file_id         TEXT REFERENCES files(id),
    status          TEXT DEFAULT 'pending',    -- pending | active | paused | error | deleted
    cron_expression TEXT,                      -- e.g. "0 9 * * 1"
    next_run        DATETIME,
    last_run        DATETIME,
    last_run_status TEXT,                      -- success | error
    created_at      DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at      DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### 6.4 execution_logs Table

```sql
CREATE TABLE execution_logs (
    id            TEXT PRIMARY KEY,            -- UUID
    job_id        TEXT NOT NULL REFERENCES automations(id) ON DELETE CASCADE,
    user_id       TEXT NOT NULL,
    started_at    DATETIME NOT NULL,
    completed_at  DATETIME,
    duration_ms   INTEGER,
    total_rows    INTEGER,
    affected_rows INTEGER,
    skipped_rows  INTEGER,
    error_count   INTEGER DEFAULT 0,
    status        TEXT,                        -- success | error | partial
    log_lines     TEXT,                        -- JSON array of log strings
    error_detail  TEXT                         -- Full error if failed
);
```

### 6.5 credentials Table

```sql
CREATE TABLE credentials (
    id              TEXT PRIMARY KEY,          -- UUID
    user_id         TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    service         TEXT NOT NULL,             -- twilio | smtp | google_sheets
    encrypted_value TEXT NOT NULL,             -- AES-256-GCM encrypted JSON
    created_at      DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at      DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, service)
);
```

### 6.6 admin_audit_log Table

```sql
CREATE TABLE admin_audit_log (
    id              TEXT PRIMARY KEY,          -- UUID
    admin_user_id   TEXT NOT NULL,
    action_type     TEXT NOT NULL,
    resource_type   TEXT NOT NULL,
    resource_id     TEXT,
    before_snapshot TEXT,                      -- JSON
    after_snapshot  TEXT,                      -- JSON
    ip_address      TEXT,
    performed_at    DATETIME DEFAULT CURRENT_TIMESTAMP,
    notes           TEXT
);
-- This table has NO UPDATE or DELETE permissions. Append-only.
```

### 6.7 Indexes

```sql
CREATE INDEX idx_automations_user_id ON automations(user_id);
CREATE INDEX idx_automations_status ON automations(status);
CREATE INDEX idx_execution_logs_job_id ON execution_logs(job_id);
CREATE INDEX idx_execution_logs_started_at ON execution_logs(started_at);
CREATE INDEX idx_credentials_user_service ON credentials(user_id, service);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_audit_performed_at ON admin_audit_log(performed_at);
```

---

## 7. Building Blocks Engine

### 7.1 Block Registry

```python
# engine/registry.py

BLOCK_REGISTRY = {
    "read_csv": {
        "category": "sources",
        "description": "Read data from a user-uploaded CSV file",
        "params": ["path"],
        "output": "dataframe"
    },
    "read_google_sheet": {
        "category": "sources",
        "description": "Read data from a Google Sheets URL",
        "params": ["url"],
        "output": "dataframe"
    },
    "filter_by_days_overdue": {
        "category": "filters",
        "description": "Keep rows where a date column is more than N days in the past",
        "params": ["date_column", "days"],
        "input": "dataframe",
        "output": "dataframe"
    },
    "filter_by_status": {
        "category": "filters",
        "description": "Exclude rows where a status column equals a specific value (e.g. exclude paid customers)",
        "params": ["status_column", "exclude_value"],
        "input": "dataframe",
        "output": "dataframe"
    },
    "filter_by_value_below": {
        "category": "filters",
        "description": "Keep rows where a numeric column is below a threshold",
        "params": ["column", "threshold"],
        "input": "dataframe",
        "output": "dataframe"
    },
    "filter_by_column_match": {
        "category": "filters",
        "description": "Keep rows where a column matches a specific value",
        "params": ["column", "value"],
        "input": "dataframe",
        "output": "dataframe"
    },
    "send_whatsapp": {
        "category": "actions",
        "description": "Send a WhatsApp message to each row using a message template with {column_name} placeholders",
        "params": ["message_template", "phone_column"],
        "input": "dataframe",
        "output": "results"
    },
    "send_email": {
        "category": "actions",
        "description": "Send an email summary or per-row emails to a recipient",
        "params": ["recipient_email", "subject", "mode"],
        "input": "dataframe",
        "output": "results"
    },
    "generate_pdf": {
        "category": "actions",
        "description": "Generate a PDF report from the data and email it",
        "params": ["title", "recipient_email"],
        "input": "dataframe",
        "output": "file"
    },
    "write_log": {
        "category": "outputs",
        "description": "Record execution results to the activity log",
        "params": [],
        "input": "any",
        "output": "none"
    }
}
```

### 7.2 Example Block Implementation

```python
# blocks/filters/filter_by_status.py
import pandas as pd

def filter_by_status(
    df: pd.DataFrame,
    status_column: str,
    exclude_value: str
) -> pd.DataFrame:
    """
    Exclude rows where status_column equals exclude_value.
    Case-insensitive comparison.
    Example: exclude_value="paid" removes all rows where payment_status is "paid".
    """
    if status_column not in df.columns:
        raise ValueError(f"Column '{status_column}' not found. Available: {list(df.columns)}")

    mask = df[status_column].str.lower().str.strip() != exclude_value.lower().strip()
    filtered = df[mask].copy()
    return filtered
```

```python
# blocks/actions/send_whatsapp.py
from twilio.rest import Client
import pandas as pd

def send_whatsapp(
    df: pd.DataFrame,
    message_template: str,
    phone_column: str,
    sid: str,
    token: str,
    from_: str,
    dry_run: bool = False
) -> list:
    results = []

    for _, row in df.iterrows():
        try:
            msg = message_template.format(**row.to_dict())
            phone = str(row[phone_column]).strip()

            if not phone.startswith("+"):
                phone = "+91" + phone  # default India country code

            if dry_run:
                results.append({
                    "to": phone,
                    "message": msg,
                    "status": "would_send"
                })
            else:
                client = Client(sid, token)
                client.messages.create(
                    body=msg,
                    from_=f"whatsapp:{from_}",
                    to=f"whatsapp:{phone}"
                )
                results.append({
                    "to": phone,
                    "message": msg,
                    "status": "sent"
                })
        except Exception as e:
            results.append({
                "to": row.get(phone_column, "unknown"),
                "message": "",
                "status": "error",
                "error": str(e)
            })

    return results
```

---

## 8. Recipe Engine

### 8.1 Recipe JSON Structure

```json
{
  "name": "Overdue Payment Reminder",
  "steps": [
    {
      "block": "read_csv",
      "params": { "path": "{{file_path}}" }
    },
    {
      "block": "filter_by_days_overdue",
      "params": { "date_column": "due_date", "days": 7 }
    },
    {
      "block": "filter_by_status",
      "params": { "status_column": "payment_status", "exclude_value": "paid" }
    },
    {
      "block": "send_whatsapp",
      "params": {
        "message_template": "Hi {name}, your payment of ₹{amount} is overdue. Please clear it soon.",
        "phone_column": "phone"
      }
    },
    {
      "block": "write_log",
      "params": {}
    }
  ],
  "schedule": {
    "type": "cron",
    "day_of_week": "mon",
    "hour": 9,
    "minute": 0
  }
}
```

### 8.2 Pydantic Recipe Validation

```python
# schemas/recipe.py
from pydantic import BaseModel, validator
from typing import Any
from engine.registry import BLOCK_REGISTRY

class RecipeStep(BaseModel):
    block: str
    params: dict[str, Any]

    @validator("block")
    def block_must_exist(cls, v):
        if v not in BLOCK_REGISTRY:
            raise ValueError(f"Block '{v}' not found in registry. Available: {list(BLOCK_REGISTRY.keys())}")
        return v

class Schedule(BaseModel):
    type: str = "cron"
    day_of_week: str | None = None  # mon, tue, wed, thu, fri, sat, sun, * 
    hour: int
    minute: int = 0

    @validator("hour")
    def valid_hour(cls, v):
        if not 0 <= v <= 23:
            raise ValueError("Hour must be 0-23")
        return v

class Recipe(BaseModel):
    name: str
    steps: list[RecipeStep]
    schedule: Schedule

    @validator("steps")
    def steps_must_start_with_source(cls, v):
        if not v or not v[0].block.startswith("read_"):
            raise ValueError("First step must be a data source (read_csv, read_google_sheet)")
        return v

    @validator("steps")
    def steps_must_end_with_log(cls, v):
        if not v or v[-1].block != "write_log":
            raise ValueError("Last step must be write_log")
        return v
```

### 8.3 Recipe Runner

```python
# engine/runner.py
import importlib
import pandas as pd
from security.encryption import decrypt_credential
from db.models import Credential
from schemas.recipe import Recipe

def execute_recipe(
    recipe: Recipe,
    credentials: dict,
    file_path: str,
    dry_run: bool = False,
    log_callback=None
) -> dict:
    context = {}
    log_lines = []
    error_count = 0

    def log(msg: str):
        log_lines.append(msg)
        if log_callback:
            log_callback(msg)

    for step in recipe.steps:
        block_name = step.block
        params = step.params.copy()

        # Inject credentials based on block type
        if block_name == "send_whatsapp":
            creds = decrypt_credential(credentials.get("twilio"))
            params.update({
                "sid": creds["sid"],
                "token": creds["token"],
                "from_": creds["from_number"],
                "dry_run": dry_run
            })

        elif block_name == "send_email":
            creds = decrypt_credential(credentials.get("smtp"))
            params.update({
                "smtp_host": creds["host"],
                "smtp_port": creds.get("port", 587),
                "smtp_user": creds["user"],
                "smtp_password": creds["password"],
                "dry_run": dry_run
            })

        elif block_name == "generate_pdf":
            creds = decrypt_credential(credentials.get("smtp"))
            params.update({
                "smtp_host": creds["host"],
                "smtp_password": creds["password"],
                "dry_run": dry_run
            })

        # Inject file path for source blocks
        if block_name.startswith("read_"):
            params["path"] = file_path

        # Dynamically load and execute block
        category = BLOCK_REGISTRY[block_name]["category"]
        module = importlib.import_module(f"blocks.{category}.{block_name}")
        func = getattr(module, block_name)

        try:
            if context.get("dataframe") is not None and BLOCK_REGISTRY[block_name].get("input") == "dataframe":
                result = func(context["dataframe"], **params)
            else:
                result = func(**params)

            if isinstance(result, pd.DataFrame):
                context["dataframe"] = result
                log(f"✓ {block_name}: {len(result)} rows")
            elif isinstance(result, list):
                context["last_result"] = result
                sent = sum(1 for r in result if r["status"] in ("sent", "would_send"))
                errors = sum(1 for r in result if r["status"] == "error")
                error_count += errors
                prefix = "[DRY RUN] Would send" if dry_run else "Sent"
                log(f"✓ {block_name}: {prefix} {sent} messages, {errors} errors")
            else:
                log(f"✓ {block_name}: complete")

        except Exception as e:
            log(f"✗ {block_name}: ERROR — {str(e)}")
            error_count += 1
            break

    total_rows = len(context.get("dataframe", pd.DataFrame())) if context.get("dataframe") is not None else 0
    affected = len(context.get("last_result", [])) if context.get("last_result") else 0

    return {
        "success": error_count == 0,
        "dry_run": dry_run,
        "total_rows": total_rows,
        "affected_rows": affected,
        "error_count": error_count,
        "log_lines": log_lines,
        "sample_actions": context.get("last_result", [])[:5] if dry_run else []
    }
```

---

## 9. Dry Run System

### 9.1 How Dry Run Works

The dry run uses the user's **real uploaded file** with **real filter logic** but intercepts external actions (WhatsApp, Email) before they execute. No mock data anywhere.

```python
# engine/dry_run.py
from engine.runner import execute_recipe
from schemas.recipe import Recipe

async def run_dry_run(
    recipe: Recipe,
    credentials: dict,
    file_path: str
) -> dict:
    """
    Execute the recipe against real data with dry_run=True.
    Returns a preview of what would happen in live execution.
    """
    result = execute_recipe(
        recipe=recipe,
        credentials=credentials,
        file_path=file_path,
        dry_run=True
    )

    return {
        "total_rows": result["total_rows"],
        "affected_rows": result["affected_rows"],
        "skipped_rows": result["total_rows"] - result["affected_rows"],
        "sample_actions": result["sample_actions"],
        "log_lines": result["log_lines"],
        "ready_to_deploy": result["success"]
    }
```

### 9.2 What the User Sees After Dry Run

```
Preview complete ✓

Read 47 customers from your file
After filtering (overdue > 7 days, status ≠ paid): 12 customers

Sample messages that would be sent:
→ +919876543210  "Hi Ravi, your ₹4500 payment is overdue."
→ +918765432109  "Hi Meena, your ₹1200 payment is overdue."
→ +917654321098  "Hi Arjun, your ₹9750 payment is overdue."
... and 9 more

35 customers skipped (paid or not yet overdue)

Does this look right? Click Deploy to make it live.
```

---

## 10. Scheduler Design

### 10.1 APScheduler Setup

```python
# engine/scheduler.py
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from apscheduler.jobstores.sqlalchemy import SQLAlchemyJobStore
from apscheduler.executors.pool import ThreadPoolExecutor

scheduler = AsyncIOScheduler(
    jobstores={
        "default": SQLAlchemyJobStore(url="sqlite:///./jobs.db")
    },
    executors={
        "default": ThreadPoolExecutor(max_workers=10)
    },
    job_defaults={
        "coalesce": True,          # If missed, run once not multiple times
        "max_instances": 1,        # Never run same job twice simultaneously
        "misfire_grace_time": 60   # Allow 60s late start before skipping
    }
)

def start_scheduler():
    scheduler.start()
```

### 10.2 Job Registration

```python
def register_automation(job_id: str, recipe: dict, credentials: dict, file_path: str):
    schedule = recipe["schedule"]

    # Build cron kwargs from schedule
    cron_kwargs = {
        "hour": schedule["hour"],
        "minute": schedule.get("minute", 0)
    }

    if schedule.get("day_of_week") and schedule["day_of_week"] != "*":
        cron_kwargs["day_of_week"] = schedule["day_of_week"]

    scheduler.add_job(
        func=run_scheduled_job,
        trigger="cron",
        id=job_id,
        replace_existing=True,
        kwargs={
            "job_id": job_id,
            "recipe": recipe,
            "credentials": credentials,
            "file_path": file_path
        },
        **cron_kwargs
    )
```

---

## 11. Live Log Streaming (SSE)

### 11.1 SSE Architecture

```python
# sse/streamer.py
import asyncio
from collections import defaultdict

# In-memory queue per job_id
log_queues: dict[str, asyncio.Queue] = defaultdict(asyncio.Queue)

async def push_log(job_id: str, message: str):
    await log_queues[job_id].put(message)

async def stream_logs(job_id: str):
    queue = log_queues[job_id]
    while True:
        try:
            message = await asyncio.wait_for(queue.get(), timeout=30.0)
            if message == "__DONE__":
                yield f"data: {message}\n\n"
                break
            yield f"data: {message}\n\n"
        except asyncio.TimeoutError:
            yield "data: __HEARTBEAT__\n\n"
```

```python
# api/logs.py
from fastapi import APIRouter
from fastapi.responses import StreamingResponse
from sse_starlette.sse import EventSourceResponse
from sse.streamer import stream_logs

router = APIRouter()

@router.get("/api/logs/{job_id}/stream")
async def log_stream(job_id: str, user=Depends(get_current_user)):
    # Verify job belongs to user
    return EventSourceResponse(stream_logs(job_id))
```

---

## 12. Credential Encryption

```python
# security/encryption.py
import os, json
from cryptography.fernet import Fernet

def get_fernet():
    key = os.environ["AUTOFLOW_ENC_KEY"]
    return Fernet(key.encode() if isinstance(key, str) else key)

def encrypt_credential(data: dict) -> str:
    f = get_fernet()
    return f.encrypt(json.dumps(data).encode()).decode()

def decrypt_credential(encrypted: str) -> dict:
    f = get_fernet()
    return json.loads(f.decrypt(encrypted.encode()).decode())

# Generate a key for first-time setup:
# python -c "from cryptography.fernet import Fernet; print(Fernet.generate_key().decode())"
```

---

## 13. Error Handling Strategy

| Failure Point | What Happens | User Sees |
|---|---|---|
| LLM returns invalid JSON | Retry once with error appended to prompt | Conversation continues, no interruption |
| LLM fails twice | Return error message in chat | "I couldn't understand that. Can you rephrase?" |
| Recipe Pydantic validation fails | Return field-level errors | Chat message explaining what's wrong |
| Dry run block throws exception | Stop dry run, return error | "Preview failed: Column 'due_date' not found in your file" |
| File not found at execution time | Log error, mark job as error | Proof panel shows error with detail |
| Twilio API error at runtime | Continue other rows, log error per row | "11 sent, 1 failed — +91987... returned error" |
| Scheduled job misses its time | APScheduler skips (coalesce=True) | No duplicate execution |
| OAuth provider unreachable | Return 503 | "Login with Google is unavailable. Try email login." |

---

## 14. Rate Limiting

```python
# middleware/rate_limit.py — implemented as FastAPI middleware

LIMITS = {
    "chat_messages": { "count": 50,  "window_seconds": 3600 },  # 50 messages/hour
    "automation_create": { "count": 10, "window_seconds": 86400 }, # 10/day
    "file_upload": { "count": 20, "window_seconds": 86400 },     # 20/day
    "run_now": { "count": 5, "window_seconds": 3600 }            # 5 manual triggers/hour
}
```

Rate limit state stored in SQLite for v1, Redis for v2.

---

## 15. Security Considerations

- **Passwords:** bcrypt with cost factor 12. Never stored in plaintext.
- **JWT:** HS256 signed. Secret in env var. Never logged.
- **OAuth tokens:** Never stored. Only the user profile info extracted.
- **Credentials:** AES-256-GCM via Fernet. Encryption key in env var, never in DB.
- **File uploads:** Stored in user-scoped directory `/uploads/{user_id}/`. Users cannot access other users' files.
- **SQL injection:** SQLAlchemy ORM prevents injection. No raw SQL with user input.
- **File path traversal:** All file paths validated against allowed directory.
- **Admin routes:** Role checked on every request from JWT payload. No client-supplied role.
- **CORS:** Configured to allow only the frontend domain.

---

## 16. Deployment Plan

| Component | Platform | Notes |
|---|---|---|
| FastAPI backend | Railway | Free tier, auto-deploy from GitHub |
| SQLite database | Railway volume | Persisted across deployments |
| File storage | Railway volume | `/uploads/` directory |
| Env variables | Railway env settings | Never in code |
| OAuth redirect URLs | Configured in Google/GitHub Console | Must match Railway domain |

**Environment variables required:**
```bash
JWT_SECRET=
AUTOFLOW_ENC_KEY=
GROQ_API_KEY=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=
DATABASE_URL=sqlite:///./autoflow.db
FRONTEND_URL=https://autoflow.vercel.app
```

---

*AutoFlow Backend PRD — v1.0 — Final Year Engineering Project*
