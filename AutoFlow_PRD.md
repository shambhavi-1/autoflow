# AutoFlow — Product Requirements Document

**Natural Language Automation Platform**
Complete Product Requirements Document
Final Year Engineering Project | 2025–2026

> Covers: Product PRD · Backend Architecture · AI/ML Design · Frontend · Scalability

---

## 1. Product Overview

AutoFlow is a SaaS platform that enables non-technical small business owners to create, test, and run automated workflows by describing them in plain English. Instead of hiring a developer or learning Zapier, a user types one sentence — *"Send a WhatsApp reminder to every customer overdue by more than 7 days, every Monday at 9am"* — and AutoFlow handles the rest.

The system uses a Large Language Model (LLM) solely to parse that natural language sentence into a structured JSON object. The actual automation is then executed by a pre-built, tested Python template. This template-based approach — as opposed to AI-generated code — ensures reliability, predictability, and full auditability of every automation that runs.

| Attribute | Detail |
|---|---|
| Platform Name | AutoFlow |
| Type | SaaS (Software as a Service) |
| Target Market | Small businesses in India and emerging markets |
| Core Value | Run business automations without writing code |
| Architecture | Template-based execution + LLM intent extraction |

---

## 2. Target Users and Personas

### 2.1 Primary Persona — The Small Business Owner

| Attribute | Detail |
|---|---|
| Name | Ravi Kumar |
| Role | Owns a wholesale textile business with 3 employees |
| Technical skill | Can use WhatsApp and Excel; has never written code |
| Pain point | Manually sends payment reminders to 40+ customers every Monday |
| Goal | Automate reminders and stock alerts without hiring a developer |
| Willingness to pay | ₹500–₹2000/month if it saves 5+ hours of manual work |

### 2.2 Secondary Persona — The Operations Manager

| Attribute | Detail |
|---|---|
| Name | Priya Mehta |
| Role | Operations head at a mid-size distributor (15 employees) |
| Technical skill | Comfortable with Google Sheets; understands basic automation concepts |
| Pain point | Needs weekly PDF sales reports emailed to management every Friday |
| Goal | Set up recurring reports without depending on the IT team |
| Willingness to pay | ₹2000–₹5000/month for team access |

### 2.3 Admin Persona

Platform administrators who manage the AutoFlow deployment. They can view all users, all automations, all execution logs, and suspend accounts if needed. This role is internal to the AutoFlow team.

---

## 3. Problem Statement

### 3.1 The Core Problem

Small businesses in India run significant portions of their operations manually — sending reminders via WhatsApp, copying data from Excel to generate reports, checking stock levels by eye. These tasks are repetitive, error-prone, and time-consuming. The owner is the one doing them.

Existing solutions fail this segment for different reasons:

- **Zapier and Make** require integrations that assume Western SaaS tools (Slack, HubSpot, Salesforce). Indian SMBs use WhatsApp, CSV files, and custom spreadsheets.
- **Hiring a developer** costs ₹30,000–₹80,000 upfront and requires ongoing maintenance.
- **No-code tools** have steep learning curves — drag-and-drop builders are not intuitive for users who think in natural language.

### 3.2 What AutoFlow Solves

- Reduces the automation creation barrier to a single English sentence
- Works with data sources Indian SMBs already use: CSV files and Google Sheets
- Sends to channels Indian businesses actually use: WhatsApp and Email
- Removes dependency on developers for recurring operational tasks

---

## 4. Goals and Non-Goals

### 4.1 Goals (In Scope)

- Accept a natural language automation description and create a working scheduled automation from it
- Support three validated automation types: overdue payment reminders, low stock alerts, and weekly PDF reports
- Test every automation in a sandboxed environment before it touches real data
- Stream real-time execution logs to the user after every run
- Encrypt all stored credentials (Twilio SID, SMTP passwords, API keys)
- Support JWT-based authentication with user-level data isolation
- Allow admin users to view all users, automations, and logs
- Allow users to modify existing automations via natural language (e.g., "change the day to Friday")

### 4.2 Non-Goals (Out of Scope for v1)

- AI-generated code: the LLM does not write executable code — it only fills templates
- Multi-step workflows with branching logic
- Native integrations beyond Twilio, SMTP, and Google Sheets
- Mobile application
- On-premise deployment
- Real-time data sources (webhooks, live APIs)

---

## 5. Detailed Use Cases

| ID | Use Case | Actor | Trigger | Expected Output |
|---|---|---|---|---|
| UC-01 | Create overdue reminder | Business owner | Types natural language + uploads CSV | WhatsApp sent to overdue customers every Monday |
| UC-02 | Create low stock alert | Operations manager | Types sentence + uploads inventory CSV | Email alert when stock drops below threshold |
| UC-03 | Create weekly PDF report | Owner / manager | Types sentence + uploads sales CSV | PDF report emailed every Friday |
| UC-04 | View running automations | Any user | Clicks Dashboard | List of all automations with status and last run time |
| UC-05 | View live execution log | Any user | Clicks automation → Run Now | Real-time streaming log of messages sent, rows scanned, errors |
| UC-06 | Modify an automation | Any user | Types modification request | Sandbox re-run + redeployment with new parameters |
| UC-07 | Pause/resume automation | Any user | Clicks Pause on dashboard | Cron job suspended; no further executions until resumed |
| UC-08 | Admin views all data | Admin | Logs in as admin | Full view of all users, automations, and logs across the platform |
| UC-09 | Register and log in | New user | Visits signup page | JWT issued; user redirected to home page |
| UC-10 | Sandbox failure recovery | System | Sandbox fails once | LLM re-reads error, corrects parameters, retries once automatically |

---

## 6. User Journeys

### 6.1 Primary Journey — Creating an Overdue Reminder

1. User registers at autoflow.app and logs in. JWT is issued and stored in browser.
2. On the Home page, user types: *"Send a WhatsApp reminder to customers overdue by more than 7 days, every Monday at 9am"* in the input box.
3. User uploads `customers.csv` (columns: name, phone, amount, due_date).
4. User enters their Twilio SID and token in the credentials section. These are encrypted and stored.
5. User clicks **Create Automation**.
6. System calls the LLM with the sentence. LLM returns validated JSON: `template=overdue_reminder`, `overdue_days=7`, `schedule=Monday 9am`.
7. System runs the script against mock data in a 10-second sandbox. No network access.
8. Sandbox passes. System registers a cron job in APScheduler. Job ID is stored in SQLite.
9. User sees the automation appear in their Dashboard with status **Active**.
10. Every Monday at 9am, the script runs automatically. The proof panel shows: *"Scanned 47 rows. Found 12 overdue customers. Sent 12 WhatsApp messages. 0 failures. 3.2s."*

### 6.2 Secondary Journey — Modifying an Automation

1. User navigates to Dashboard, clicks their existing overdue reminder automation.
2. User types: *"Change the reminder to go on Friday instead of Monday."*
3. System passes the modification to the LLM. LLM patches the schedule JSON parameter.
4. System re-runs the sandbox with the updated parameters.
5. Sandbox passes. APScheduler updates the cron job. Dashboard shows updated schedule.

---

## 7. Functional Requirements

### 7.1 Authentication and Access Control

| ID | Requirement | Acceptance Criteria |
|---|---|---|
| FR-01 | User registration | POST /auth/register accepts email + password. Password stored as bcrypt hash. Returns 201 on success. |
| FR-02 | User login | POST /auth/login returns signed JWT with user_id and role. Token expires in 24 hours. |
| FR-03 | Route protection | All /api/* endpoints require valid JWT in Authorization header. Returns 401 if missing or expired. |
| FR-04 | Data isolation | Users can only access their own automations and logs. Queries always filter by user_id from JWT. |
| FR-05 | Admin access | Users with role=admin can call /admin/* endpoints to view all users, automations, and logs. |

### 7.2 Automation Creation

| ID | Requirement | Acceptance Criteria |
|---|---|---|
| FR-06 | NL input | System accepts a plain English sentence describing the automation. |
| FR-07 | File upload | System accepts CSV file or Google Sheets URL as data source. |
| FR-08 | LLM extraction | LLM outputs valid JSON matching the target template schema within 3 seconds. |
| FR-09 | Schema validation | Pydantic rejects any JSON missing required fields. Returns 422 with field-level error detail. |
| FR-10 | LLM retry | If JSON is invalid, system retries the LLM call once with the error appended. If it fails again, returns 500 with user-readable message. |
| FR-11 | Sandbox test | Script runs against mock CSV in subprocess with no network, 10s timeout. Must exit with code 0 to proceed. |
| FR-12 | Sandbox retry | If sandbox fails, LLM self-corrects parameters once. Second failure stops creation and returns error. |
| FR-13 | Job registration | On sandbox pass, cron job is registered in APScheduler and persisted to SQLite. |

### 7.3 Execution and Logging

| ID | Requirement | Acceptance Criteria |
|---|---|---|
| FR-14 | Scheduled execution | Jobs run at the configured cron schedule. Missed jobs during downtime are not re-run. |
| FR-15 | Manual trigger | User can click Run Now to trigger immediate execution outside the schedule. |
| FR-16 | Live log streaming | SSE endpoint streams log lines to the frontend in real time during execution. |
| FR-17 | Log persistence | Each execution writes a row to execution_logs: job_id, run_at, sent, skipped, errors. |
| FR-18 | Proof panel | Frontend displays the latest execution summary and historical log list. |

---

## 8. Non-Functional Requirements

| Category | Requirement | Target |
|---|---|---|
| Performance | LLM response time | < 3 seconds for intent extraction |
| Performance | Automation creation end-to-end | < 15 seconds including sandbox |
| Performance | SSE first log line latency | < 500ms from execution start |
| Reliability | Scheduler persistence | Jobs survive server restarts via SQLite-backed APScheduler |
| Reliability | Sandbox isolation | No sandbox run can affect real credentials or external APIs |
| Reliability | Uptime target | > 99% for scheduler; < 5 minutes unplanned downtime per month |
| Security | Password storage | bcrypt with cost factor 12+ |
| Security | JWT signing | HS256 or RS256; secret never exposed in logs |
| Security | Credential encryption | AES-256-GCM via Python cryptography library; keys stored in env var |
| Scalability | Concurrent users | Support 100 concurrent users with < 2s API response time |
| Scalability | Job capacity | Support 500 active scheduled jobs without scheduler degradation |

---

## 9. System Architecture

### 9.1 High-Level Architecture

```
Layer 1 — Frontend        (React 18 + Tailwind CSS, hosted on Vercel)
Layer 2 — API Gateway     (FastAPI on Railway)
Layer 3 — AI Layer        (Ollama Llama 3 local  OR  GPT-4o-mini via API)
Layer 4 — Template Engine (3 pre-built Python automation scripts)
Layer 5 — Sandbox         (Python subprocess, no network, 10s timeout)
Layer 6 — Scheduler       (APScheduler with SQLite persistence)
Layer 7 — Storage         (SQLite — users, jobs, logs, encrypted credentials)
Layer 8 — Notifications   (Twilio WhatsApp, SMTP Email)
```

### 9.2 Folder Structure — Backend

```
autoflow-backend/
├── main.py                   # FastAPI app entry point
├── auth/
│   ├── routes.py             # /auth/register, /auth/login
│   ├── models.py             # User SQLite model
│   └── jwt_utils.py          # Token create/verify
├── api/
│   ├── automations.py        # Create, list, modify, delete
│   ├── logs.py               # Execution log endpoints
│   └── admin.py              # Admin-only endpoints
├── llm/
│   ├── client.py             # Ollama / OpenAI API wrapper
│   ├── prompts.py            # System prompt + few-shot examples
│   └── extractor.py          # extract_intent() with retry
├── templates/
│   ├── overdue_reminder.py   # Template 1
│   ├── low_stock_alert.py    # Template 2
│   └── weekly_report.py      # Template 3
├── sandbox/
│   ├── runner.py             # subprocess isolation
│   ├── mock_customers.csv
│   ├── mock_inventory.csv
│   └── mock_sales.csv
├── scheduler/
│   ├── setup.py              # APScheduler init + SQLite store
│   └── job_runner.py         # Cron job wrapper with logging
├── security/
│   └── encryption.py         # encrypt_credential / decrypt_credential
├── db/
│   ├── database.py           # SQLite connection
│   └── models.py             # Job, ExecutionLog schemas
├── sse/
│   └── streamer.py           # SSE event queue per job
└── requirements.txt
```

### 9.3 Folder Structure — Frontend

```
autoflow-frontend/
├── src/
│   ├── pages/
│   │   ├── Home.jsx          # NL input + file upload + create
│   │   ├── Dashboard.jsx     # List automations + status
│   │   └── ProofPanel.jsx    # Live SSE log viewer
│   ├── components/
│   │   ├── AutomationCard.jsx
│   │   ├── LogStream.jsx     # SSE consumer
│   │   ├── CredentialForm.jsx
│   │   └── RunNowButton.jsx
│   ├── hooks/
│   │   ├── useSSE.js         # SSE hook with reconnect
│   │   └── useAutomations.js # React Query hook
│   ├── api/
│   │   └── client.js         # Axios instance with JWT header
│   └── App.jsx
├── tailwind.config.js
└── vercel.json
```

---

## 10. Backend API Design

### 10.1 Authentication Endpoints

| Method | Endpoint | Request Body | Response |
|---|---|---|---|
| POST | /auth/register | { email, password } | 201: { user_id, email } \| 409: email exists |
| POST | /auth/login | { email, password } | 200: { access_token, token_type } \| 401: invalid credentials |
| GET | /auth/me | (JWT header) | 200: { user_id, email, role } |

### 10.2 Automation Endpoints

| Method | Endpoint | Notes |
|---|---|---|
| POST | /api/automations/create | Multipart: sentence (text) + file (CSV). Returns job_id. |
| GET | /api/automations | Returns list of user's automations with status, last_run, next_run. |
| GET | /api/automations/{job_id} | Returns full detail of one automation. |
| PATCH | /api/automations/{job_id}/modify | Body: { modification_text }. Re-runs LLM + sandbox + redeploys. |
| POST | /api/automations/{job_id}/run | Triggers immediate execution. Streams logs via SSE. |
| PATCH | /api/automations/{job_id}/pause | Pauses the cron job. Status becomes paused. |
| PATCH | /api/automations/{job_id}/resume | Resumes a paused job. |
| DELETE | /api/automations/{job_id} | Removes job from scheduler and marks deleted in DB. |

### 10.3 Logs and SSE Endpoints

| Method | Endpoint | Notes |
|---|---|---|
| GET | /api/logs/{job_id} | Returns list of execution log records for a job. |
| GET | /api/stream/{job_id} | SSE endpoint. Streams real-time log lines during execution. |

### 10.4 Admin Endpoints

| Method | Endpoint | Notes |
|---|---|---|
| GET | /admin/users | Returns all registered users. Admin only. |
| GET | /admin/automations | Returns all automations across all users. |
| GET | /admin/logs | Returns all execution logs across all users. |
| PATCH | /admin/users/{user_id}/suspend | Suspends a user account. Their jobs stop running. |

---

## 11. Data Models and Pydantic Schemas

### 11.1 Database Tables

| Table | Key Columns |
|---|---|
| users | id (UUID), email, hashed_password, role (user\|admin), is_active, created_at |
| jobs | id (UUID), user_id (FK), template, parameters_json, status, cron_expression, created_at, last_run, next_run |
| execution_logs | id, job_id (FK), run_at, sent_count, skipped_count, error_count, duration_ms, log_text |
| credentials | id, user_id (FK), service (twilio\|smtp), encrypted_value, created_at |

### 11.2 Pydantic Schema — Overdue Reminder

```python
class OverdueReminderParams(BaseModel):
    template: Literal['overdue_reminder']
    sheet_path: str
    overdue_days: int = Field(gt=0, le=365)
    message_template: str = Field(min_length=10, max_length=500)
    schedule: ScheduleConfig

class ScheduleConfig(BaseModel):
    type: Literal['cron', 'interval']
    day_of_week: Optional[str]   # 'mon', 'tue', ...
    hour: int = Field(ge=0, le=23)
    minute: int = Field(ge=0, le=59, default=0)
```

### 11.3 Pydantic Schema — Low Stock Alert

```python
class LowStockAlertParams(BaseModel):
    template: Literal['low_stock_alert']
    sheet_path: str
    quantity_column: str
    threshold: int = Field(gt=0)
    recipient_email: EmailStr
    schedule: ScheduleConfig
```

### 11.4 Pydantic Schema — Weekly Report

```python
class WeeklyReportParams(BaseModel):
    template: Literal['weekly_report']
    sheet_path: str
    report_title: str
    recipient_email: EmailStr
    schedule: ScheduleConfig   # typically Friday 18:00
```

---

## 12. AI and ML Design

### 12.1 Problem Definition

The AI component has one job: read a natural language sentence from a non-technical user and output a structured JSON object that matches one of three predefined Pydantic schemas. The LLM does not write code, does not execute anything, and does not make any external API calls. It is a constrained translator.

### 12.2 System Prompt Design

The system prompt uses three design patterns to enforce reliability: role assignment, strict output constraint, and enumeration of valid values for every field.

```
SYSTEM PROMPT (condensed):
You are an automation intent extractor for AutoFlow.
Read the user's sentence and output ONLY a raw JSON object.
Do not include any explanation, markdown, or code fences.

Valid templates: overdue_reminder, low_stock_alert, weekly_report
Valid schedule.day_of_week: mon, tue, wed, thu, fri, sat, sun
schedule.hour must be 0-23 (24-hour format)
overdue_days must be a positive integer
threshold must be a positive integer

Example input:  Send WhatsApp to overdue customers every Monday at 9am
Example output: {
  "template": "overdue_reminder",
  "overdue_days": 7,
  "message_template": "Hi {name}, payment of {amount} is overdue.",
  "schedule": { "type": "cron", "day_of_week": "mon", "hour": 9, "minute": 0 }
}
```

### 12.3 Retry Mechanism

1. **LLM call 1:** Send sentence with system prompt. Attempt to parse JSON.
2. If JSON parse fails OR Pydantic validation fails: append the error message to the prompt and call LLM again (call 2).
3. If call 2 also fails: return HTTP 500 with user-readable message: *"Could not understand your request. Please rephrase."*

### 12.4 Model Choice Tradeoffs

| Model | Cost | Latency | Privacy | Reliability | Recommendation |
|---|---|---|---|---|---|
| Ollama Llama 3 (local) | Free | ~2–4s (CPU) | Full — no data leaves server | Good for structured output | Use for development and privacy-sensitive demos |
| GPT-4o-mini (API) | ~$0.0001/call | ~1–2s | Data sent to OpenAI | Excellent schema compliance | Use for production; lowest failure rate |

### 12.5 Evaluation Metrics

- **JSON parse success rate** — target > 97% on first attempt
- **Schema validation pass rate** — target > 95% on first attempt
- **End-to-end accuracy** — tested against 50 held-out sentence variations per template
- **Retry utilisation** — rate of retries should stay below 5% in production

---

## 13. Sandbox Architecture

### 13.1 Design Principles

- Every automation script must be tested before it runs against real data or real APIs
- The sandbox has no network access — all API calls (Twilio, SMTP) are mocked
- The sandbox has a hard 10-second timeout — infinite loops or slow paths are killed
- If the sandbox fails, no cron job is registered

### 13.2 Implementation

```python
def sandbox_test(params: dict, template_name: str) -> tuple[bool, str]:
    mock_data = f'sandbox/mock_{template_name}.csv'
    env = os.environ.copy()
    env['SANDBOX_MODE'] = 'true'   # templates check this and skip real API calls
    env['MOCK_DATA_PATH'] = mock_data
    try:
        result = subprocess.run(
            ['python', f'sandbox/run_{template_name}.py', json.dumps(params)],
            capture_output=True,
            text=True,
            timeout=10,
            env=env
        )
        if result.returncode == 0:
            return True, 'Sandbox passed'
        return False, result.stderr
    except subprocess.TimeoutExpired:
        return False, 'Script timed out'
```

### 13.3 Mock Data Files

Each template has a corresponding mock CSV with 3–5 rows of realistic fake data. The mock data is designed to always trigger at least one action (e.g., at least one customer is overdue, at least one product is below threshold) so the sandbox validates the full execution path.

---

## 14. Security Considerations

### 14.1 Authentication

- Passwords are hashed using bcrypt with a minimum cost factor of 12
- JWTs are signed with a secret stored in an environment variable — never hardcoded
- JWT expiry is 24 hours. Refresh token support is a v2 feature.
- All /api/* and /admin/* routes require a valid JWT. Missing or expired tokens return 401.

### 14.2 Credential Encryption

User-provided API keys (Twilio SID, Twilio token, SMTP password) are encrypted at rest using AES-256-GCM via Python's `cryptography` library. The encryption key is stored as an environment variable and never written to the database.

```python
from cryptography.fernet import Fernet

ENCRYPTION_KEY = os.environ['AUTOFLOW_ENC_KEY']   # 32-byte base64 key
fernet = Fernet(ENCRYPTION_KEY)

def encrypt_credential(plaintext: str) -> str:
    return fernet.encrypt(plaintext.encode()).decode()

def decrypt_credential(ciphertext: str) -> str:
    return fernet.decrypt(ciphertext.encode()).decode()
```

### 14.3 Sandbox Isolation

- Subprocess runs with `SANDBOX_MODE=true` — templates detect this and skip all real API calls
- No network access is granted to the subprocess environment
- Subprocess is killed after 10 seconds regardless of state
- Subprocess cannot write outside its designated temp directory

### 14.4 Data Isolation

- All database queries include a `user_id` filter derived from the JWT — never from request body
- Admin endpoints are gated by role check on the decoded JWT payload
- Uploaded CSV files are stored in a user-scoped directory and deleted after sandbox testing

---

## 15. Error Handling Strategy

| Failure Point | Behaviour | User Sees |
|---|---|---|
| LLM returns invalid JSON (attempt 1) | Retry with error appended to prompt | Loading spinner continues |
| LLM returns invalid JSON (attempt 2) | Return HTTP 500 | "Could not understand your request. Please rephrase." |
| Pydantic validation fails | Return HTTP 422 with field errors | Field-level error messages highlighted in UI |
| Sandbox fails (attempt 1) | LLM re-reads stderr, corrects parameters, retries sandbox | "Sandbox testing... retrying" status message |
| Sandbox fails (attempt 2) | Stop creation, return HTTP 500 | "Automation could not be validated. Please check your data." |
| Sandbox timeout | Kill subprocess, treat as failure | "Script timed out in sandbox. Simplify your automation." |
| Scheduled job fails at runtime | Log errors to execution_logs, send no messages | Proof panel shows error count |
| Twilio API error at runtime | Log error per message, continue remaining messages | Proof panel shows which messages failed |
| File upload malformed | Return HTTP 400 with column name expected | "Your CSV is missing required columns: phone, due_date" |

---

## 16. Rate Limiting and Abuse Prevention

- **Automation creation:** 10 automations per user per day (free tier); 100 per day (paid)
- **LLM calls:** limited to 20 per user per hour to prevent abuse of API costs
- **Run Now trigger:** limited to 5 manual triggers per automation per hour
- **File upload size:** maximum 5 MB per CSV file
- **Credential storage:** maximum 10 credential sets per user
- **Implementation:** via FastAPI middleware using a Redis-backed token bucket (or in-memory for v1)

---

## 17. Observability

### 17.1 Application Logging

- Every LLM call is logged: input sentence, output JSON, latency, success/failure
- Every sandbox run is logged: template, parameters hash, exit code, stderr (truncated to 500 chars), duration
- Every job execution is logged to `execution_logs` table and streamed via SSE
- Authentication events (login, failed login, token expiry) are logged with IP address

### 17.2 Key Metrics to Track

| Metric | Alert Threshold |
|---|---|
| LLM parse success rate | < 90% in last 1 hour |
| Sandbox failure rate | < 80% pass rate in last 1 hour |
| Job execution failure rate | Any job failing > 3 consecutive times |
| API p95 response time | > 5 seconds |
| Active scheduler jobs | > 500 (capacity warning) |

---

## 18. Scalability Strategy

### 18.1 Current Architecture (v1)

SQLite and a single FastAPI process running on Railway. Sufficient for up to 500 active jobs and 100 concurrent users. SQLite handles concurrent reads well; write contention is low because job executions are infrequent (cron schedules).

### 18.2 Scale-Up Path (v2+)

- Replace SQLite with PostgreSQL for concurrent writes and connection pooling
- Move APScheduler to a dedicated worker process using Celery Beat
- Replace SSE with WebSockets backed by Redis pub/sub for multi-instance deployments
- Add a template registry in the database — new templates added via admin UI, not code deployment
- Add a dynamic prompt injection system so the LLM prompt is generated from the template registry, not hardcoded

### 18.3 Dynamic Template Registry (Extension Design)

The current system has three templates hardcoded in Python files. The extension adds a `templates` table in the database with the following schema:

| Column | Type | Purpose |
|---|---|---|
| template_id | UUID | Primary key |
| name | TEXT | Machine name e.g. birthday_reminder |
| display_name | TEXT | Human name e.g. Birthday Greeting |
| required_params | JSON | Pydantic-compatible schema for validation |
| script_path | TEXT | Relative path to Python template file |
| prompt_hint | TEXT | Description injected into LLM system prompt |
| version | INTEGER | For backward compatibility on schema changes |
| is_active | BOOLEAN | Toggle templates on/off without deleting |

The LLM's system prompt is assembled at runtime by querying this table, so adding a new automation type requires only inserting a new row and uploading a new script file — no backend code changes.

---

## 19. Frontend Design

### 19.1 Pages

- **Home** — Large text input box labelled "Describe your automation in plain English", file upload button for CSV, credentials section (collapsible), Create Automation button
- **Dashboard** — Card grid of all automations. Each card: automation name, template type, status badge (Active / Paused / Error), last run timestamp, next run timestamp, Run Now button, Pause button
- **Proof Panel** — Opens as a slide-over panel when clicking an automation. Shows live streaming log lines (SSE consumer) and a table of historical execution summaries

### 19.2 State Management

React Query is used for all server state: fetching automations list, fetching logs, posting new automations. Local `useState` manages form input, file selection, and credential fields. No Redux — the application is not complex enough to warrant it.

### 19.3 SSE Handling

```javascript
function useSSE(jobId) {
  const [lines, setLines] = useState([]);
  useEffect(() => {
    const es = new EventSource(`/api/stream/${jobId}`, {
      headers: { Authorization: `Bearer ${getToken()}` }
    });
    es.onmessage = (e) => setLines(prev => [...prev, e.data]);
    es.onerror = () => { es.close(); };
    return () => es.close();
  }, [jobId]);
  return lines;
}
```

### 19.4 UI/UX Guidelines

- Tailwind CSS only — no component library to keep bundle small
- Mobile-responsive: single column on small screens, two column on desktop
- Loading states: skeleton cards on dashboard load; spinner on automation creation
- Error states: inline error messages under each field; toast notification for network failures
- Empty state: friendly illustration and prompt when user has no automations yet

---

## 20. Limitations

- Three automation templates only in v1 — expanding requires adding a new Python file and database row
- SQLite limits horizontal scaling — cannot run multiple backend instances sharing state
- LLM may misparse ambiguous sentences (e.g., "remind them next week" has no specific day)
- No webhook or real-time trigger support — all automations are schedule-based
- File upload only — no direct API integration with external systems in v1
- English only for natural language input

---

## 21. Future Scope

- Multi-step workflows — chain automations where output of step 1 feeds step 2
- Webhook triggers — run automation when a payment is received or a form is submitted
- More channels — Telegram, SMS, push notifications
- More data sources — direct database connections, REST API polling
- Template marketplace — users can publish and share automation templates
- Hindi and regional language support for natural language input
- Mobile app — iOS and Android for managing and monitoring automations
- Analytics dashboard — charts of messages sent, success rates, time saved

---

## 22. Deployment Plan

| Component | Platform | Notes |
|---|---|---|
| React frontend | Vercel | Free tier; automatic deploys from GitHub main branch |
| FastAPI backend | Railway | Free tier with 512MB RAM; sufficient for demo |
| SQLite database | Persisted on Railway volume | Backed up daily via Railway volume snapshots |
| Ollama (LLM) | Co-located on Railway | Or replaced by GPT-4o-mini API for production |
| Environment secrets | Railway + Vercel env vars | AUTOFLOW_ENC_KEY, OPENAI_API_KEY, JWT_SECRET |

**CI/CD:** GitHub Actions runs lint and unit tests on every push. Deployment to Railway and Vercel is triggered automatically on merge to main. The entire infrastructure can be deployed for ₹0/month during development and demo phase.

---

*Final Year Engineering Project | Confidential*
