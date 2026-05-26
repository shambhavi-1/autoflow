# AutoFlow — Backend PRD
### Natural Language Automation Platform · Backend Specification
**Version:** 1.0 · **Project Type:** Final Year Engineering Project 2025–2026
**Stack:** Python 3.11 · FastAPI · SQLite · APScheduler · Ollama / OpenAI · Pydantic v2

---

## Table of Contents

1. [System Overview](#1-system-overview)
2. [Architecture Diagram](#2-architecture-diagram)
3. [Technology Stack Decisions](#3-technology-stack-decisions)
4. [Project Structure](#4-project-structure)
5. [Module 1 — Auth](#5-module-1--auth)
6. [Module 2 — LLM Extraction](#6-module-2--llm-extraction)
7. [Module 3 — Automation Creation Pipeline](#7-module-3--automation-creation-pipeline)
8. [Module 4 — Sandbox](#8-module-4--sandbox)
9. [Module 5 — Scheduler](#9-module-5--scheduler)
10. [Module 6 — Templates](#10-module-6--templates)
11. [Module 7 — Execution & SSE Streaming](#11-module-7--execution--sse-streaming)
12. [Module 8 — Admin](#12-module-8--admin)
13. [Database Schema](#13-database-schema)
14. [API Reference — Full Endpoint Spec](#14-api-reference--full-endpoint-spec)
15. [Security Architecture](#15-security-architecture)
16. [Error Handling Reference](#16-error-handling-reference)
17. [Rate Limiting Architecture](#17-rate-limiting-architecture)
18. [Observability & Logging](#18-observability--logging)
19. [Scalability & Migration Path](#19-scalability--migration-path)
20. [Deployment & CI/CD](#20-deployment--cicd)
21. [Test Plan](#21-test-plan)

---

## 1. System Overview

### What the backend does

The AutoFlow backend is a FastAPI application that orchestrates 6 sequential concerns:

```
User sentence (NL)
        │
        ▼
[1] LLM Extraction     → Sentence → JSON (template + params)
        │
        ▼
[2] Pydantic Validation → JSON → Validated schema object
        │
        ▼
[3] Sandbox Test       → Run template script against mock data
        │
        ▼
[4] Cron Registration  → Schedule job in APScheduler + SQLite
        │
        ▼
[5] Job Execution      → Script runs on schedule, logs streamed via SSE
        │
        ▼
[6] Log Persistence    → execution_logs table + real-time SSE delivery
```

### Design philosophy

- **Template-first:** The LLM extracts intent; Python templates execute it. LLM never writes code.
- **Fail fast:** Every failure point surfaces a clear error before real data or APIs are touched.
- **Single source of truth:** SQLite is the single store for jobs, logs, and credentials.
- **Security by default:** AES-256-GCM encryption on credentials; JWT on all routes; user_id filter on all queries.

---

## 2. Architecture Diagram

```
                    ┌──────────────────────────────────────────────┐
                    │               CLIENT (React)                 │
                    └────────────────────┬─────────────────────────┘
                                         │  HTTPS + JWT
                    ┌────────────────────▼─────────────────────────┐
                    │            FASTAPI APPLICATION               │
                    │  ┌──────────┐  ┌──────────┐  ┌──────────┐  │
                    │  │   Auth   │  │   API    │  │  Admin   │  │
                    │  │  Router  │  │  Router  │  │  Router  │  │
                    │  └────┬─────┘  └────┬─────┘  └────┬─────┘  │
                    │       └─────────────┼──────────────┘        │
                    │               ┌─────▼──────┐                │
                    │               │  Services  │                │
                    │  ┌────────────┼────────────┼─────────────┐  │
                    │  │  LLM       │  Sandbox   │  Scheduler  │  │
                    │  │  Extractor │  Runner    │  Manager    │  │
                    │  └────┬───────┴────┬───────┴──────┬──────┘  │
                    │       │            │              │          │
                    │  ┌────▼──┐  ┌─────▼──┐  ┌───────▼───────┐  │
                    │  │Ollama/│  │Template│  │  APScheduler  │  │
                    │  │OpenAI │  │Scripts │  │  + SQLite DB  │  │
                    │  └───────┘  └────────┘  └───────────────┘  │
                    │                │                            │
                    │  ┌─────────────▼──────────────────────┐    │
                    │  │         SSE Streamer                │    │
                    │  │  (queue per job_id → EventSource)  │    │
                    │  └────────────────────────────────────┘    │
                    └──────────────────────────────────────────────┘
                                         │
                    ┌────────────────────▼─────────────────────────┐
                    │   EXTERNAL SERVICES                          │
                    │   Twilio WhatsApp API  ·  SMTP Email Server  │
                    └──────────────────────────────────────────────┘
```

---

## 3. Technology Stack Decisions

| Component | Choice | Reason |
|---|---|---|
| Framework | FastAPI | Async, auto OpenAPI docs, Pydantic-native, fast |
| Database | SQLite + aiosqlite | Zero ops for v1; APScheduler has native SQLite job store |
| ORM | SQLModel | Combines SQLAlchemy + Pydantic — single model for DB and API |
| Scheduler | APScheduler 3.x | Cron + SQLite job store → survives restarts; no Redis needed |
| LLM (dev) | Ollama + Llama 3 | Free, local, full data privacy |
| LLM (prod) | OpenAI GPT-4o-mini | Best schema compliance, $0.0001/call |
| Auth | python-jose + passlib | JWT signing + bcrypt hashing |
| Encryption | cryptography (Fernet) | AES-256-GCM for credential at-rest encryption |
| Validation | Pydantic v2 | Field-level validation, custom validators |
| SSE | FastAPI StreamingResponse | Native async generator → EventSource on client |
| HTTP client | httpx | Async, used for OpenAI API calls |
| Testing | pytest + pytest-asyncio | Async test support |
| Linting | ruff + mypy | Fast linting + type checking |

---

## 4. Project Structure

```
autoflow-backend/
│
├── main.py                         # App entry point, router mounts, CORS, middleware
├── config.py                       # Settings from env vars (Pydantic BaseSettings)
├── requirements.txt
│
├── auth/
│   ├── __init__.py
│   ├── router.py                   # POST /auth/register, /auth/login, GET /auth/me
│   ├── models.py                   # User SQLModel table
│   ├── schemas.py                  # RegisterRequest, LoginRequest, TokenResponse
│   ├── service.py                  # register_user(), authenticate_user()
│   └── jwt_utils.py                # create_token(), verify_token(), get_current_user()
│
├── api/
│   ├── __init__.py
│   ├── automations.py              # CRUD + modify + run endpoints
│   ├── logs.py                     # GET /api/logs/{job_id}
│   ├── stream.py                   # GET /api/stream/{job_id} (SSE)
│   └── admin.py                    # /admin/* endpoints
│
├── llm/
│   ├── __init__.py
│   ├── client.py                   # OllamaClient / OpenAIClient (same interface)
│   ├── prompts.py                  # system_prompt(), few_shot_examples
│   └── extractor.py                # extract_intent(sentence) → AutomationParams
│
├── templates/
│   ├── __init__.py
│   ├── base.py                     # BaseTemplate abstract class
│   ├── overdue_reminder.py         # Template 1: overdue customer WhatsApp reminder
│   ├── low_stock_alert.py          # Template 2: inventory threshold email alert
│   └── weekly_report.py            # Template 3: PDF report generation + email
│
├── sandbox/
│   ├── __init__.py
│   ├── runner.py                   # sandbox_test(params, template_name)
│   ├── mock_data/
│   │   ├── mock_customers.csv      # 5 rows: name, phone, amount, due_date
│   │   ├── mock_inventory.csv      # 5 rows: product, quantity, threshold
│   │   └── mock_sales.csv          # 5 rows: date, product, amount, qty
│   └── wrappers/
│       ├── run_overdue_reminder.py # Sandbox entry point for template 1
│       ├── run_low_stock_alert.py  # Sandbox entry point for template 2
│       └── run_weekly_report.py    # Sandbox entry point for template 3
│
├── scheduler/
│   ├── __init__.py
│   ├── setup.py                    # APScheduler init, SQLite job store config
│   └── job_runner.py               # execute_job(job_id) — called by scheduler
│
├── security/
│   ├── __init__.py
│   └── encryption.py               # encrypt_credential(), decrypt_credential()
│
├── db/
│   ├── __init__.py
│   ├── database.py                 # Async SQLite engine + session factory
│   └── models.py                   # SQLModel tables: User, Job, ExecutionLog, Credential
│
├── sse/
│   ├── __init__.py
│   └── streamer.py                 # SSEManager: per-job asyncio.Queue, push/subscribe
│
└── tests/
    ├── test_auth.py
    ├── test_llm_extractor.py
    ├── test_sandbox.py
    ├── test_automations.py
    └── test_streaming.py
```

---

## 5. Module 1 — Auth

### 5.1 Overview

JWT-based authentication. All protected routes use `Depends(get_current_user)` FastAPI dependency.

### 5.2 `POST /auth/register` — Full Walkthrough

```
Request:  { "email": "ravi@example.com", "password": "secure123" }

Step 1: Validate request body with RegisterRequest schema
  - email: valid email format (EmailStr)
  - password: min 8 chars, max 128 chars

Step 2: Check email uniqueness
  SELECT COUNT(*) FROM users WHERE email = :email
  → If exists: raise HTTPException(409, "Email already registered")

Step 3: Hash password
  hashed = bcrypt.hash(password, rounds=12)

Step 4: Create user
  INSERT INTO users (id, email, hashed_password, role, is_active, created_at)
  VALUES (uuid4(), email, hashed, 'user', True, now())

Step 5: Return 201
  { "user_id": "...", "email": "ravi@example.com" }
```

### 5.3 `POST /auth/login` — Full Walkthrough

```
Request:  { "email": "ravi@example.com", "password": "secure123" }

Step 1: Fetch user by email
  → If not found: raise HTTPException(401, "Invalid credentials")

Step 2: Verify password
  bcrypt.verify(password, user.hashed_password)
  → If mismatch: raise HTTPException(401, "Invalid credentials")

Step 3: Check account active
  → If not is_active: raise HTTPException(403, "Account suspended")

Step 4: Create JWT
  payload = { "sub": user.id, "role": user.role, "exp": now() + 24h }
  token = jose.jwt.encode(payload, JWT_SECRET, algorithm="HS256")

Step 5: Return 200
  { "access_token": "eyJ...", "token_type": "bearer" }
```

### 5.4 JWT Dependency — `get_current_user`

```python
async def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: AsyncSession = Depends(get_db)
) -> User:
    try:
        payload = jose.jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
        user_id = payload.get("sub")
        if user_id is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
    
    user = await db.get(User, user_id)
    if user is None or not user.is_active:
        raise credentials_exception
    return user
```

### 5.5 `get_admin_user` dependency

```python
async def get_admin_user(current_user: User = Depends(get_current_user)) -> User:
    if current_user.role != "admin":
        raise HTTPException(403, "Admin access required")
    return current_user
```

---

## 6. Module 2 — LLM Extraction

### 6.1 Purpose

Single function: `extract_intent(sentence: str) → AutomationParams`

This module is the only place in the codebase that calls the LLM. It is completely isolated.

### 6.2 System Prompt (full)

```
You are an automation intent extractor for AutoFlow.

Your job: read a plain English sentence from a small business owner and output ONLY a raw JSON object that matches one of the three templates below.

RULES:
- Output ONLY a JSON object. No explanation. No markdown. No code fences. No preamble.
- All string values must be in English.
- schedule.hour uses 24-hour format (0–23).
- If the sentence says "9am", output "hour": 9. If "6pm", output "hour": 18.
- overdue_days must be a positive integer (default 7 if not specified).
- threshold must be a positive integer (default 10 if not specified).
- day_of_week must be one of: mon, tue, wed, thu, fri, sat, sun.

VALID TEMPLATES:
1. overdue_reminder    — WhatsApp reminders to customers with overdue payments
2. low_stock_alert     — Email alert when product inventory drops below a threshold
3. weekly_report       — Automated PDF sales/data report sent by email

REQUIRED FIELDS BY TEMPLATE:

overdue_reminder:
  template, overdue_days (int), message_template (string with {name} and {amount} placeholders), schedule.type, schedule.day_of_week, schedule.hour, schedule.minute

low_stock_alert:
  template, quantity_column (string — column name in CSV), threshold (int), recipient_email (valid email), schedule.type, schedule.hour, schedule.minute

weekly_report:
  template, report_title (string), recipient_email (valid email), schedule.type, schedule.day_of_week, schedule.hour, schedule.minute

FEW-SHOT EXAMPLES:

Input: "Send a WhatsApp reminder to customers overdue by more than 7 days, every Monday at 9am"
Output: {"template":"overdue_reminder","overdue_days":7,"message_template":"Hi {name}, your payment of ₹{amount} is overdue. Please clear it at your earliest convenience.","schedule":{"type":"cron","day_of_week":"mon","hour":9,"minute":0}}

Input: "Alert me when any item in my inventory drops below 5 units, check every morning at 8am"
Output: {"template":"low_stock_alert","quantity_column":"quantity","threshold":5,"recipient_email":"user@example.com","schedule":{"type":"cron","hour":8,"minute":0}}

Input: "Send me a PDF sales report every Friday evening at 6pm"
Output: {"template":"weekly_report","report_title":"Weekly Sales Report","recipient_email":"user@example.com","schedule":{"type":"cron","day_of_week":"fri","hour":18,"minute":0}}
```

### 6.3 `extract_intent()` — Full Implementation Logic

```python
async def extract_intent(sentence: str) -> AutomationParams:
    """
    Attempt 1: Call LLM, parse JSON, validate with Pydantic.
    On failure: retry once with error context appended.
    On second failure: raise ExtractionError.
    """
    
    # Attempt 1
    raw_json = await _call_llm(sentence)
    try:
        data = json.loads(raw_json)
        return _validate_params(data)   # Pydantic validation
    except (json.JSONDecodeError, ValidationError) as e:
        error_context = str(e)
    
    # Attempt 2 — append error to prompt
    correction_prompt = f"""
    Previous attempt failed with this error:
    {error_context}
    
    Original input: {sentence}
    
    Fix the JSON and output ONLY the corrected JSON object.
    """
    raw_json_2 = await _call_llm(correction_prompt)
    try:
        data = json.loads(raw_json_2)
        return _validate_params(data)
    except (json.JSONDecodeError, ValidationError) as e:
        raise ExtractionError(
            "Could not understand your request. Please rephrase and try again."
        ) from e
```

### 6.4 LLM Client Interface

Both Ollama and OpenAI clients implement the same interface:

```python
class LLMClient(Protocol):
    async def complete(self, system: str, user: str) -> str: ...

class OpenAIClient:
    async def complete(self, system: str, user: str) -> str:
        response = await httpx_client.post(
            "https://api.openai.com/v1/chat/completions",
            headers={"Authorization": f"Bearer {OPENAI_API_KEY}"},
            json={
                "model": "gpt-4o-mini",
                "temperature": 0,
                "response_format": {"type": "json_object"},
                "messages": [
                    {"role": "system", "content": system},
                    {"role": "user", "content": user}
                ]
            }
        )
        return response.json()["choices"][0]["message"]["content"]

class OllamaClient:
    async def complete(self, system: str, user: str) -> str:
        response = await httpx_client.post(
            "http://localhost:11434/api/generate",
            json={
                "model": "llama3",
                "system": system,
                "prompt": user,
                "stream": False,
                "format": "json"
            }
        )
        return response.json()["response"]
```

Client selected at startup based on `LLM_PROVIDER` environment variable (`ollama` | `openai`).

### 6.5 Evaluation Criteria

| Metric | Target | Measured by |
|---|---|---|
| JSON parse success (attempt 1) | > 97% | `llm_parse_attempts` counter |
| Pydantic validation pass (attempt 1) | > 95% | `schema_validation_failures` counter |
| Retry rate | < 5% | `llm_retry_count / llm_total_calls` |
| P95 latency (OpenAI) | < 2s | `llm_call_duration_seconds` histogram |
| P95 latency (Ollama) | < 4s | Same histogram |

Test suite: 50 held-out sentences per template (150 total) with expected JSON output.

---

## 7. Module 3 — Automation Creation Pipeline

### 7.1 `POST /api/automations/create` — Full Step-by-Step

This is the most complex endpoint in the system. Every step is detailed below.

```
Request: multipart/form-data
  - sentence: str
  - file: UploadFile (CSV) — optional if Google Sheets URL provided
  - sheet_url: str — optional if file provided
  - credentials_id: str — optional, references stored credential

Step 0: Auth check
  Dependency: get_current_user → user

Step 1: Parse & validate inputs
  - sentence: min 10 chars, max 500 chars
  - Exactly one of: file OR sheet_url required
  - If file: validate MIME type (text/csv, application/csv)
  - If file: max 5MB size check
  - Save file to /tmp/af_{user.id}_{uuid4()}.csv

Step 2: LLM extraction
  params = await extract_intent(sentence)
  → On ExtractionError: return 500 with user-readable message
  
  Log: { user_id, sentence, params_json, latency_ms, attempt_count }

Step 3: Attach data source
  params.sheet_path = saved_csv_path  (or google_sheet_url)

Step 4: Pydantic schema validation (double-check after LLM)
  schema = get_schema_for_template(params.template)
  validated = schema(**params.dict())
  → On ValidationError: return 422 with field-level errors

Step 5: Sandbox test
  passed, message = await sandbox_test(validated.dict(), params.template)
  
  If not passed:
    # Attempt self-correction
    correction = await extract_intent(
      f"Fix these parameters for {params.template}: {validated.dict()}\nError: {message}"
    )
    validated_2 = schema(**correction.dict())
    passed_2, message_2 = await sandbox_test(validated_2.dict(), params.template)
    
    If not passed_2:
      return 500 "Automation could not be validated. Please check your data."
    else:
      validated = validated_2

Step 6: Build cron expression
  cron_expr = build_cron(validated.schedule)
  # e.g. "0 9 * * 1" for Monday 9am

Step 7: Persist job to database
  job = Job(
    id=uuid4(),
    user_id=user.id,
    template=params.template,
    parameters_json=json.dumps(validated.dict()),
    status="active",
    cron_expression=cron_expr,
    original_sentence=sentence,
    created_at=now()
  )
  db.add(job); await db.commit()

Step 8: Register cron job with APScheduler
  scheduler.add_job(
    func=execute_job,
    trigger=CronTrigger.from_crontab(cron_expr),
    args=[job.id],
    id=str(job.id),
    replace_existing=True,
    jobstore="sqlalchemy"
  )

Step 9: Clean up temp file
  os.remove(saved_csv_path)

Step 10: Return 201
  {
    "job_id": job.id,
    "template": job.template,
    "status": "active",
    "next_run": scheduler.get_job(job.id).next_run_time.isoformat(),
    "message": "Automation created successfully"
  }
```

### 7.2 `PATCH /api/automations/{job_id}/modify` — Full Step-by-Step

```
Request: { "modification_text": "Change the reminder to Friday instead of Monday" }

Step 1: Auth + ownership check
  job = await db.get(Job, job_id)
  if job.user_id != current_user.id: raise 404  # obscure ownership

Step 2: Build modification prompt
  original = json.loads(job.parameters_json)
  prompt = f"""
  Current automation parameters: {original}
  Modification request: {modification_text}
  Output ONLY the updated JSON with the modification applied.
  Keep all other parameters unchanged.
  """

Step 3: LLM extraction of modified params
  updated_params = await extract_intent(prompt)

Step 4: Pydantic validation of updated params
  schema = get_schema_for_template(job.template)
  validated = schema(**updated_params.dict())

Step 5: Re-run sandbox
  passed, message = await sandbox_test(validated.dict(), job.template)
  → On failure: return 500

Step 6: Build new cron expression
  new_cron = build_cron(validated.schedule)

Step 7: Update job in DB
  job.parameters_json = json.dumps(validated.dict())
  job.cron_expression = new_cron
  job.updated_at = now()
  await db.commit()

Step 8: Reschedule in APScheduler
  scheduler.reschedule_job(
    job_id=str(job.id),
    trigger=CronTrigger.from_crontab(new_cron)
  )

Step 9: Return 200
  { "job_id": ..., "updated_params": validated.dict(), "next_run": ... }
```

---

## 8. Module 4 — Sandbox

### 8.1 Purpose

Test every automation script against safe mock data before any cron job is registered. Zero risk of touching real Twilio, real SMTP, or real user data.

### 8.2 Isolation Mechanisms

| Mechanism | Implementation |
|---|---|
| No network access | `SANDBOX_MODE=true` env var — templates skip all external calls |
| Hard timeout | `subprocess.run(timeout=10)` — process killed at 10s |
| Mock data | Dedicated mock CSVs that always trigger ≥1 action |
| No credential access | Subprocess receives no `TWILIO_*` or `SMTP_*` env vars |
| Isolated temp dir | Subprocess CWD set to a temp directory; cannot write elsewhere |

### 8.3 `sandbox_test()` — Implementation

```python
async def sandbox_test(
    params: dict,
    template_name: str
) -> tuple[bool, str]:
    """
    Returns (success: bool, message: str)
    """
    script_path = Path(f"sandbox/wrappers/run_{template_name}.py")
    mock_csv = Path(f"sandbox/mock_data/mock_{template_name}.csv")
    
    env = {
        "SANDBOX_MODE": "true",
        "MOCK_DATA_PATH": str(mock_csv.absolute()),
        "PATH": os.environ.get("PATH", ""),
        "PYTHONPATH": os.environ.get("PYTHONPATH", ""),
    }
    # Critically: do NOT include TWILIO_*, SMTP_*, OPENAI_API_KEY
    
    params_json = json.dumps(params)
    
    try:
        result = subprocess.run(
            ["python", str(script_path), params_json],
            capture_output=True,
            text=True,
            timeout=10,
            env=env,
            cwd=tempfile.mkdtemp()
        )
        
        if result.returncode == 0:
            return True, result.stdout
        else:
            # Truncate stderr to 500 chars for safety / log size
            error = result.stderr[:500] if result.stderr else "Unknown error"
            return False, error
            
    except subprocess.TimeoutExpired:
        return False, "Script timed out after 10 seconds"
    except Exception as e:
        return False, f"Sandbox runner error: {str(e)[:200]}"
```

### 8.4 Sandbox Wrapper Pattern

Each wrapper (`run_overdue_reminder.py`) follows the same pattern:

```python
# sandbox/wrappers/run_overdue_reminder.py
import sys, json, os, csv
from datetime import date, timedelta

if __name__ == "__main__":
    params = json.loads(sys.argv[1])
    mock_path = os.environ.get("MOCK_DATA_PATH")
    sandbox_mode = os.environ.get("SANDBOX_MODE") == "true"
    
    overdue_days = params["overdue_days"]
    cutoff = date.today() - timedelta(days=overdue_days)
    
    sent = 0
    errors = 0
    
    with open(mock_path) as f:
        reader = csv.DictReader(f)
        for row in reader:
            due_date = date.fromisoformat(row["due_date"])
            if due_date < cutoff:
                if sandbox_mode:
                    # Skip real Twilio call; log what would happen
                    print(f"[SANDBOX] Would send WhatsApp to {row['phone']}: {row['name']} owes {row['amount']}")
                    sent += 1
                else:
                    # Real execution path
                    try:
                        send_whatsapp(row["phone"], params["message_template"], row)
                        sent += 1
                    except Exception as e:
                        print(f"[ERROR] Failed to send to {row['phone']}: {e}")
                        errors += 1
    
    print(f"[DONE] sent={sent} errors={errors}")
    sys.exit(0)
```

### 8.5 Mock Data Files

**mock_customers.csv:**
```
name,phone,amount,due_date
Ravi Kumar,+919876543210,15000,2026-03-10
Suresh Patel,+919876543211,8500,2026-04-10
Amit Sharma,+919876543212,22000,2026-02-28
Neha Singh,+919876543213,5000,2026-04-14
Prakash Verma,+919876543214,3000,2026-04-13
```
Note: 3 of 5 rows are >7 days overdue — guarantees at least one action triggers.

**mock_inventory.csv:**
```
product,quantity,reorder_level,supplier
Widget A,3,10,TechSupply Co
Widget B,25,10,TechSupply Co
Gadget X,2,5,GadgetWorld
Part 99,0,20,PartsHub
Module Z,18,10,ModuleStore
```
Note: 3 of 5 items below threshold.

**mock_sales.csv:**
```
date,product,amount,quantity,salesperson
2026-04-07,Widget A,15000,10,Ram
2026-04-08,Gadget X,8500,5,Priya
2026-04-09,Part 99,22000,20,Ram
2026-04-10,Widget B,5000,8,Anjali
2026-04-11,Module Z,3000,3,Ram
```

---

## 9. Module 5 — Scheduler

### 9.1 APScheduler Configuration

```python
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from apscheduler.jobstores.sqlalchemy import SQLAlchemyJobStore

jobstores = {
    "default": SQLAlchemyJobStore(url="sqlite:///./autoflow_jobs.db")
}

executors = {
    "default": {"type": "asyncio"}
}

job_defaults = {
    "coalesce": True,          # Merge missed executions into one
    "max_instances": 1,        # Never run same job twice simultaneously
    "misfire_grace_time": 60   # 60 second window to run if server just restarted
}

scheduler = AsyncIOScheduler(
    jobstores=jobstores,
    executors=executors,
    job_defaults=job_defaults,
    timezone="Asia/Kolkata"    # IST by default; user timezone in v2
)
```

### 9.2 Job Lifecycle

```
Created  →  Active  →  (Paused)  →  Active  →  Deleted
                ↓
           Execution
                ↓
          ExecutionLog row written
```

**Pause:** `scheduler.pause_job(job_id)` + `UPDATE jobs SET status='paused'`
**Resume:** `scheduler.resume_job(job_id)` + `UPDATE jobs SET status='active'`
**Delete:** `scheduler.remove_job(job_id)` + `UPDATE jobs SET status='deleted'`

### 9.3 `execute_job(job_id)` — Full Execution Flow

```python
async def execute_job(job_id: str):
    """
    Called by APScheduler at the scheduled time.
    Runs the template script and streams logs via SSE.
    """
    
    # 1. Fetch job from DB
    async with get_db() as db:
        job = await db.get(Job, job_id)
        if not job or job.status != "active":
            return
        
        params = json.loads(job.parameters_json)
        credential = await get_credential(db, job.user_id, job.template)
    
    start_time = time.monotonic()
    log_lines = []
    sent = skipped = errors = 0
    
    # 2. Start SSE stream for this job
    await sse_manager.push(job_id, {"type": "info", "msg": "Execution started"})
    
    # 3. Get real credential (decrypted)
    real_env = build_real_env(credential)
    
    # 4. Run template script (real execution, not sandbox)
    script_path = f"templates/runners/run_{job.template}.py"
    
    try:
        proc = await asyncio.create_subprocess_exec(
            "python", script_path, json.dumps(params),
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.PIPE,
            env={**os.environ, **real_env}
        )
        
        # Stream stdout lines as SSE events
        async for line in proc.stdout:
            decoded = line.decode().strip()
            log_lines.append(decoded)
            
            # Parse line to count sent/errors
            if decoded.startswith("[SENT]"):   sent += 1
            elif decoded.startswith("[SKIP]"):  skipped += 1
            elif decoded.startswith("[ERROR]"): errors += 1
            
            await sse_manager.push(job_id, {
                "type": classify_line(decoded),
                "ts": datetime.utcnow().isoformat(),
                "msg": decoded
            })
        
        await proc.wait()
        
    except Exception as e:
        errors += 1
        await sse_manager.push(job_id, {"type": "error", "msg": str(e)})
    
    # 5. Write execution log
    duration_ms = int((time.monotonic() - start_time) * 1000)
    
    async with get_db() as db:
        log = ExecutionLog(
            id=uuid4(),
            job_id=job_id,
            run_at=datetime.utcnow(),
            sent_count=sent,
            skipped_count=skipped,
            error_count=errors,
            duration_ms=duration_ms,
            log_text="\n".join(log_lines[-200:])  # Keep last 200 lines
        )
        db.add(log)
        
        # Update job last_run and next_run
        job.last_run = datetime.utcnow()
        job.next_run = scheduler.get_job(job_id).next_run_time
        await db.commit()
    
    # 6. Close SSE stream for this run
    await sse_manager.push(job_id, {
        "type": "done",
        "msg": f"[DONE] sent={sent} skipped={skipped} errors={errors} duration={duration_ms}ms"
    })
    await sse_manager.push(job_id, "[DONE]")
```

---

## 10. Module 6 — Templates

### 10.1 Template 1 — Overdue Reminder

**Input params:** `overdue_days`, `message_template`, `sheet_path`, `schedule`
**Action:** Read CSV → find rows where `due_date < today - overdue_days` → send Twilio WhatsApp

**Core logic:**
```python
def run(params: OverdueReminderParams, env: Env):
    cutoff = date.today() - timedelta(days=params.overdue_days)
    df = read_data(params.sheet_path)   # CSV or Google Sheets
    overdue = df[pd.to_datetime(df['due_date']).dt.date < cutoff]
    
    for _, row in overdue.iterrows():
        msg = params.message_template.format(
            name=row['name'],
            amount=row['amount'],
            days=(date.today() - row['due_date'].date()).days
        )
        send_whatsapp(env.twilio_sid, env.twilio_token, row['phone'], msg)
        print(f"[SENT] WhatsApp to {row['phone']}")
```

### 10.2 Template 2 — Low Stock Alert

**Input params:** `quantity_column`, `threshold`, `recipient_email`, `sheet_path`, `schedule`
**Action:** Read CSV → find rows where `quantity_column < threshold` → send summary email

### 10.3 Template 3 — Weekly Report

**Input params:** `report_title`, `recipient_email`, `sheet_path`, `schedule`
**Action:** Read CSV → aggregate totals → generate PDF (reportlab) → attach to email → send

**PDF generation:**
```python
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle
# Build PDF in memory (BytesIO), attach to SMTP email
```

### 10.4 `read_data()` — Unified data loader

```python
def read_data(path: str) -> pd.DataFrame:
    if path.startswith("https://docs.google.com/spreadsheets"):
        # Extract sheet ID, use CSV export URL
        sheet_id = extract_sheet_id(path)
        export_url = f"https://docs.google.com/spreadsheets/d/{sheet_id}/export?format=csv"
        return pd.read_csv(export_url)
    else:
        return pd.read_csv(path)
```

---

## 11. Module 7 — Execution & SSE Streaming

### 11.1 SSEManager

```python
class SSEManager:
    def __init__(self):
        self._queues: dict[str, asyncio.Queue] = {}
    
    def create_stream(self, job_id: str):
        self._queues[job_id] = asyncio.Queue()
    
    async def push(self, job_id: str, data: dict | str):
        if job_id in self._queues:
            await self._queues[job_id].put(data)
    
    async def subscribe(self, job_id: str) -> AsyncGenerator:
        queue = self._queues.get(job_id)
        if not queue:
            return
        while True:
            item = await queue.get()
            if item == "[DONE]":
                break
            yield f"data: {json.dumps(item)}\n\n"
    
    def cleanup(self, job_id: str):
        self._queues.pop(job_id, None)

sse_manager = SSEManager()
```

### 11.2 `GET /api/stream/{job_id}` Endpoint

```python
@router.get("/stream/{job_id}")
async def stream_logs(
    job_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    # Verify ownership
    job = await db.get(Job, job_id)
    if not job or job.user_id != current_user.id:
        raise HTTPException(404)
    
    sse_manager.create_stream(job_id)
    
    return StreamingResponse(
        sse_manager.subscribe(job_id),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
            "Connection": "keep-alive"
        }
    )
```

---

## 12. Module 8 — Admin

All endpoints use `Depends(get_admin_user)`.

### 12.1 Admin Capabilities

| Action | Endpoint | Notes |
|---|---|---|
| List all users | GET /admin/users | Paginated, filterable by role/status |
| List all automations | GET /admin/automations | Paginated, filterable by status/template |
| List all logs | GET /admin/logs | Paginated, filterable by date/job/user |
| Suspend user | PATCH /admin/users/{id}/suspend | Sets `is_active=False`; all their jobs paused |
| Unsuspend user | PATCH /admin/users/{id}/unsuspend | Restores `is_active=True` |

### 12.2 Suspend user cascade

```python
async def suspend_user(user_id: str, db: AsyncSession):
    user = await db.get(User, user_id)
    user.is_active = False
    
    # Pause all their active jobs
    jobs = await db.exec(
        select(Job).where(Job.user_id == user_id, Job.status == "active")
    )
    for job in jobs:
        scheduler.pause_job(str(job.id))
        job.status = "paused"
    
    await db.commit()
```

---

## 13. Database Schema

### 13.1 `users` table

```sql
CREATE TABLE users (
    id          TEXT PRIMARY KEY,          -- UUID
    email       TEXT NOT NULL UNIQUE,
    hashed_password TEXT NOT NULL,
    role        TEXT NOT NULL DEFAULT 'user',  -- 'user' | 'admin'
    is_active   INTEGER NOT NULL DEFAULT 1,
    created_at  TEXT NOT NULL
);
CREATE INDEX idx_users_email ON users(email);
```

### 13.2 `jobs` table

```sql
CREATE TABLE jobs (
    id                  TEXT PRIMARY KEY,  -- UUID
    user_id             TEXT NOT NULL REFERENCES users(id),
    template            TEXT NOT NULL,     -- 'overdue_reminder' | 'low_stock_alert' | 'weekly_report'
    parameters_json     TEXT NOT NULL,     -- Full validated params as JSON string
    original_sentence   TEXT NOT NULL,     -- The user's original NL input
    status              TEXT NOT NULL DEFAULT 'active',  -- 'active'|'paused'|'deleted'
    cron_expression     TEXT NOT NULL,     -- e.g. "0 9 * * 1"
    created_at          TEXT NOT NULL,
    updated_at          TEXT,
    last_run            TEXT,
    next_run            TEXT
);
CREATE INDEX idx_jobs_user_id ON jobs(user_id);
CREATE INDEX idx_jobs_status ON jobs(status);
```

### 13.3 `execution_logs` table

```sql
CREATE TABLE execution_logs (
    id              TEXT PRIMARY KEY,  -- UUID
    job_id          TEXT NOT NULL REFERENCES jobs(id),
    run_at          TEXT NOT NULL,
    sent_count      INTEGER NOT NULL DEFAULT 0,
    skipped_count   INTEGER NOT NULL DEFAULT 0,
    error_count     INTEGER NOT NULL DEFAULT 0,
    duration_ms     INTEGER NOT NULL DEFAULT 0,
    log_text        TEXT               -- Last 200 lines of stdout, newline-separated
);
CREATE INDEX idx_logs_job_id ON execution_logs(job_id);
CREATE INDEX idx_logs_run_at ON execution_logs(run_at);
```

### 13.4 `credentials` table

```sql
CREATE TABLE credentials (
    id              TEXT PRIMARY KEY,  -- UUID
    user_id         TEXT NOT NULL REFERENCES users(id),
    service         TEXT NOT NULL,     -- 'twilio' | 'smtp'
    key_name        TEXT NOT NULL,     -- 'account_sid' | 'auth_token' | 'smtp_host' | etc.
    encrypted_value TEXT NOT NULL,     -- AES-256-GCM encrypted, Fernet format
    created_at      TEXT NOT NULL
);
CREATE INDEX idx_credentials_user_id ON credentials(user_id);
CREATE UNIQUE INDEX idx_credentials_user_service_key 
    ON credentials(user_id, service, key_name);
```

### 13.5 SQLModel Table Definitions

```python
class Job(SQLModel, table=True):
    id: str = Field(default_factory=lambda: str(uuid4()), primary_key=True)
    user_id: str = Field(foreign_key="users.id", index=True)
    template: str
    parameters_json: str
    original_sentence: str
    status: str = "active"
    cron_expression: str
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: Optional[datetime] = None
    last_run: Optional[datetime] = None
    next_run: Optional[datetime] = None
```

---

## 14. API Reference — Full Endpoint Spec

### Auth

| Method | Path | Auth | Request | Response |
|---|---|---|---|---|
| POST | /auth/register | None | `{email, password}` | 201 `{user_id, email}` |
| POST | /auth/login | None | `{email, password}` | 200 `{access_token, token_type}` |
| GET | /auth/me | JWT | — | 200 `{user_id, email, role}` |

### Automations

| Method | Path | Auth | Request | Response |
|---|---|---|---|---|
| POST | /api/automations/create | JWT | multipart: `sentence`, `file` | 201 `{job_id, template, next_run}` |
| GET | /api/automations | JWT | — | 200 `[AutomationSummary]` |
| GET | /api/automations/{id} | JWT | — | 200 `AutomationDetail` |
| PATCH | /api/automations/{id}/modify | JWT | `{modification_text}` | 200 `{job_id, next_run}` |
| POST | /api/automations/{id}/run | JWT | — | 200 (SSE via `/api/stream/{id}`) |
| PATCH | /api/automations/{id}/pause | JWT | — | 200 `{status: "paused"}` |
| PATCH | /api/automations/{id}/resume | JWT | — | 200 `{status: "active"}` |
| DELETE | /api/automations/{id} | JWT | — | 204 No Content |

### Logs & Streaming

| Method | Path | Auth | Response |
|---|---|---|---|
| GET | /api/logs/{job_id} | JWT | 200 `[ExecutionLogSummary]` |
| GET | /api/stream/{job_id} | JWT | `text/event-stream` |

### Credentials

| Method | Path | Auth | Request | Response |
|---|---|---|---|---|
| POST | /api/credentials | JWT | `{service, key_name, value}` | 201 `{id, service, key_name}` |
| GET | /api/credentials | JWT | — | 200 `[{id, service, key_name}]` (values never returned) |
| PUT | /api/credentials/{id} | JWT | `{value}` | 200 `{id}` |
| DELETE | /api/credentials/{id} | JWT | — | 204 |

### Admin

| Method | Path | Auth | Response |
|---|---|---|---|
| GET | /admin/users | JWT + admin | `[UserSummary]` |
| GET | /admin/automations | JWT + admin | `[AutomationSummary]` |
| GET | /admin/logs | JWT + admin | `[ExecutionLogSummary]` |
| PATCH | /admin/users/{id}/suspend | JWT + admin | `{status: "suspended"}` |
| PATCH | /admin/users/{id}/unsuspend | JWT + admin | `{status: "active"}` |

### Response Models

```python
class AutomationSummary(BaseModel):
    job_id: str
    template: str
    original_sentence: str
    status: str
    cron_expression: str
    created_at: datetime
    last_run: Optional[datetime]
    next_run: Optional[datetime]
    last_execution: Optional[ExecutionLogSummary]

class ExecutionLogSummary(BaseModel):
    id: str
    run_at: datetime
    sent_count: int
    skipped_count: int
    error_count: int
    duration_ms: int
```

---

## 15. Security Architecture

### 15.1 Threat Model

| Threat | Mitigation |
|---|---|
| Password breach | bcrypt rounds=12; never stored plain |
| JWT theft | Short expiry (24h); HTTPS only |
| Credential exposure | AES-256-GCM at rest; never returned in API responses |
| Cross-user data access | All queries filter by `user_id` from JWT (not request body) |
| Sandbox abuse | No network; 10s timeout; temp dir CWD |
| File upload attacks | MIME check; 5MB limit; deleted post-sandbox |
| Log injection | stderr truncated to 500 chars before storage |
| LLM prompt injection | Fixed system prompt; user input goes only to `user` role |
| Admin escalation | `role` field set only at registration; cannot be self-modified |

### 15.2 Environment Variables (required)

```bash
JWT_SECRET=<32+ random bytes, base64>
AUTOFLOW_ENC_KEY=<Fernet key — 32 bytes base64url>
LLM_PROVIDER=openai          # or 'ollama'
OPENAI_API_KEY=<sk-...>      # required if LLM_PROVIDER=openai
ALLOWED_ORIGINS=https://autoflow.vercel.app
DATABASE_URL=sqlite+aiosqlite:///./autoflow.db
```

### 15.3 CORS Configuration

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS.split(","),
    allow_credentials=True,
    allow_methods=["GET", "POST", "PATCH", "DELETE"],
    allow_headers=["Authorization", "Content-Type"],
)
```

---

## 16. Error Handling Reference

### 16.1 HTTP Error Codes Used

| Code | When |
|---|---|
| 400 | Malformed request, missing required CSV columns |
| 401 | Missing or expired JWT |
| 403 | Insufficient role (non-admin accessing admin routes) |
| 404 | Resource not found (always obscures ownership — return 404 not 403) |
| 409 | Conflict (duplicate email on register) |
| 413 | File too large (> 5MB) |
| 422 | Pydantic validation failure (field-level errors) |
| 429 | Rate limit exceeded |
| 500 | LLM failure, sandbox failure, unhandled exception |

### 16.2 Error Response Format

```json
{
  "detail": "Human-readable message for the user",
  "code": "MACHINE_READABLE_CODE",
  "fields": {              // present only for 422
    "overdue_days": "Must be a positive integer"
  }
}
```

### 16.3 Custom Exception Classes

```python
class ExtractionError(Exception): pass       # LLM failed both attempts
class SandboxError(Exception): pass          # Sandbox failed both attempts
class OwnershipError(Exception): pass        # User doesn't own resource
class CredentialMissingError(Exception): pass # Required credential not stored
```

---

## 17. Rate Limiting Architecture

### 17.1 Limits (v1 — in-memory, per process)

| Resource | Free tier | Paid tier | Window |
|---|---|---|---|
| Automation creation | 10 | 100 | Per day |
| LLM API calls | 20 | 200 | Per hour |
| Run Now triggers | 5 | 20 | Per automation, per hour |
| File uploads | 20 | 200 | Per day |

### 17.2 Implementation (v1 — simple in-memory)

```python
from collections import defaultdict
from datetime import datetime, timedelta

class RateLimiter:
    def __init__(self, max_calls: int, window: timedelta):
        self.max_calls = max_calls
        self.window = window
        self._calls: dict[str, list[datetime]] = defaultdict(list)
    
    def check(self, key: str) -> bool:
        now = datetime.utcnow()
        cutoff = now - self.window
        self._calls[key] = [t for t in self._calls[key] if t > cutoff]
        if len(self._calls[key]) >= self.max_calls:
            return False
        self._calls[key].append(now)
        return True
```

v2: Replace with Redis-backed sliding window for multi-instance support.

---

## 18. Observability & Logging

### 18.1 Structured Log Format

All application logs use structured JSON:
```json
{
  "timestamp": "2026-04-14T09:00:01.234Z",
  "level": "INFO",
  "module": "llm.extractor",
  "event": "llm_call_success",
  "user_id": "...",
  "template": "overdue_reminder",
  "latency_ms": 1243,
  "attempt": 1
}
```

### 18.2 Key Metrics (tracked in application)

| Metric | Type | Description |
|---|---|---|
| `llm_calls_total` | Counter | Total LLM calls, labelled by provider + attempt |
| `llm_call_duration_ms` | Histogram | LLM latency distribution |
| `llm_parse_failures_total` | Counter | JSON parse failures |
| `sandbox_runs_total` | Counter | Sandbox runs, labelled by template + result |
| `job_executions_total` | Counter | Job runs, labelled by template + status |
| `api_request_duration_ms` | Histogram | API latency by route |
| `active_jobs_count` | Gauge | Current active jobs in scheduler |

### 18.3 Alert Thresholds

| Metric | Alert if |
|---|---|
| LLM parse success rate | < 90% in last 60 minutes |
| Sandbox pass rate | < 80% in last 60 minutes |
| Job failure rate | Same job fails 3+ consecutive times |
| API p95 | > 5 seconds |
| Active jobs | > 450 (approaching 500 capacity) |

---

## 19. Scalability & Migration Path

### 19.1 v1 Limits

| Resource | v1 Limit | Why |
|---|---|---|
| Concurrent users | 100 | Single FastAPI process, 512MB RAM |
| Active jobs | 500 | APScheduler in-process limit |
| Database | SQLite | Single writer; sufficient for <1000 daily writes |
| LLM | Sequential | No request queue; concurrent LLM calls possible but unthrottled |

### 19.2 v2 Migration Steps (in order)

1. **SQLite → PostgreSQL:** Change `DATABASE_URL`. SQLModel models unchanged.
2. **APScheduler → Celery Beat:** Replace scheduler setup; job execution logic unchanged.
3. **SSE → WebSocket + Redis pub/sub:** For multi-instance SSE delivery.
4. **In-memory rate limiter → Redis:** Drop-in replacement, same API.
5. **Template registry table:** Add `templates` table; generate LLM prompt dynamically.
6. **LLM request queue:** Add asyncio.Queue with concurrency limit (max 5 simultaneous LLM calls).

---

## 20. Deployment & CI/CD

### 20.1 Infrastructure

| Component | Platform | Config |
|---|---|---|
| FastAPI app | Railway | `Procfile: web: uvicorn main:app --host 0.0.0.0 --port $PORT` |
| SQLite DB | Railway volume | Mounted at `/data/autoflow.db` |
| APScheduler jobs DB | Railway volume | `/data/autoflow_jobs.db` |
| Environment secrets | Railway dashboard | JWT_SECRET, AUTOFLOW_ENC_KEY, OPENAI_API_KEY |
| Ollama (dev) | Railway or local | `ollama pull llama3` |

### 20.2 `Procfile`

```
web: uvicorn main:app --host 0.0.0.0 --port $PORT --workers 1 --loop uvloop
```

Single worker only — APScheduler and SSE queues are in-process. Multi-worker requires migration to external scheduler and Redis.

### 20.3 GitHub Actions CI

```yaml
name: CI

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with: { python-version: "3.11" }
      - run: pip install -r requirements.txt
      - run: ruff check .
      - run: mypy . --ignore-missing-imports
      - run: pytest tests/ -v --asyncio-mode=auto
      
  deploy:
    needs: test
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: railway/deploy@v1
        with: { railway-token: ${{ secrets.RAILWAY_TOKEN }} }
```

---

## 21. Test Plan

### 21.1 Unit Tests

| Module | Tests |
|---|---|
| `auth/service.py` | register success, duplicate email, login success, login wrong password, inactive account |
| `auth/jwt_utils.py` | token creation, token verification, expired token, tampered token |
| `llm/extractor.py` | 50 sentences × 3 templates = 150 extraction tests; retry on failure; failure on both attempts |
| `sandbox/runner.py` | pass on valid mock; fail on invalid params; timeout handling |
| `scheduler/job_runner.py` | mock execution, log persistence, SSE push |
| `security/encryption.py` | encrypt/decrypt round-trip; different keys produce different ciphertext |

### 21.2 Integration Tests

| Test | Description |
|---|---|
| Full creation pipeline | Register → Login → Create automation → verify DB + scheduler |
| Sandbox failure + retry | Inject bad params → verify LLM correction → verify sandbox pass |
| Job execution | Trigger execute_job() → verify log row created + SSE events |
| Modify automation | Create → modify → verify scheduler reschedule |
| Admin suspend | Create user + jobs → suspend → verify jobs paused |

### 21.3 Load Testing

Target: 100 concurrent users, 500 active jobs.

Tool: `locust` with scenarios:
- Browse dashboard (GET /api/automations)
- Create automation (POST /api/automations/create with mock CSV)
- Stream logs (GET /api/stream/{id})

Pass criteria: p95 API response time < 2s; zero 5xx errors under normal load.

---

*AutoFlow Backend PRD · v1.0 · Final Year Engineering Project 2025–2026*
