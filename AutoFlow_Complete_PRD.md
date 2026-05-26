# AutoFlow — Complete Product Requirements Document (PRD)

> **Project Title**: AutoFlow — AI-Powered Workflow Automation Platform  
> **Version**: 1.0  
> **Date**: May 2026  
> **Authors**: [Team Names Here]  
> **Status**: Active Development  

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Problem Statement](#2-problem-statement)
3. [Project Objectives](#3-project-objectives)
4. [System Architecture](#4-system-architecture)
5. [Technology Stack](#5-technology-stack)
6. [Module Breakdown](#6-module-breakdown)
   - 6.1 Frontend Application
   - 6.2 Backend API Server
   - 6.3 AI/ML Engine (LLM Integration)
   - 6.4 Block-Based Execution Engine
   - 6.5 Scheduler & Job Runner
   - 6.6 Admin Panel
7. [Database Schema](#7-database-schema)
8. [API Inventory](#8-api-inventory)
9. [Security Architecture](#9-security-architecture)
10. [UI/UX Design](#10-uiux-design)
11. [Existing Features Summary](#11-existing-features-summary)
12. [Planned Feature: Gmail OTP Verification](#12-planned-feature-gmail-otp-verification)
13. [Planned Feature: Forgot Password](#13-planned-feature-forgot-password)
14. [Planned Feature: Post-Deployment Data Querying](#14-planned-feature-post-deployment-data-querying)
15. [Non-Functional Requirements](#15-non-functional-requirements)
16. [Testing Strategy](#16-testing-strategy)
17. [Deployment Strategy](#17-deployment-strategy)
18. [Future Scope](#18-future-scope)
19. [References](#19-references)

---

## 1. Executive Summary

**AutoFlow** is an AI-powered workflow automation platform that allows non-technical users to create, deploy, and manage scheduled data-driven automations using **plain English conversations**. Users describe what they want to automate — such as "Remind overdue customers every Monday via email" — and the system's AI assistant intelligently maps the request to a structured, executable workflow pipeline.

The platform follows a **DATA SOURCE → FILTER → ACTION → SCHEDULE** paradigm, where modular "blocks" are composed into recipes. Each recipe is validated in a sandboxed environment before deployment and executed on a cron-based schedule.

### Key Differentiators
- **Conversational Automation Creation**: No coding, no drag-and-drop — just a natural language chat with an AI assistant.
- **Block-Based Execution Engine**: Modular, pluggable blocks (read_csv, filter_by_value_below, send_email, etc.) that can be composed into any workflow.
- **Sandbox Validation**: Every automation is dry-run tested in an isolated subprocess before going live.
- **Real-Time Streaming**: The AI assistant streams responses token-by-token via Server-Sent Events (SSE).
- **Visual Workflow Editor**: React Flow-powered DAG visualization of automation pipelines.
- **Full Admin Panel**: Platform-wide user management, automation oversight, audit logs, rate limiting, and health monitoring.

---

## 2. Problem Statement

Small businesses and teams rely on repetitive manual processes: sending overdue payment reminders, checking inventory levels, generating weekly reports, and monitoring student attendance. These tasks:

1. **Waste time** — staff manually check spreadsheets and send notifications.
2. **Are error-prone** — human errors in filtering and notification lead to missed actions.
3. **Require technical skills** — existing automation tools (Zapier, n8n) require technical understanding of APIs, webhooks, and integrations.

AutoFlow solves this by letting users describe their workflow in plain English, upload their data (CSV or Google Sheets), and have the AI build, validate, and schedule the automation end-to-end.

---

## 3. Project Objectives

| # | Objective | Measure of Success |
|---|-----------|-------------------|
| 1 | Enable non-technical users to create automations via natural language | User can go from English sentence to deployed automation in < 5 minutes |
| 2 | Support multiple data sources and action channels | CSV, Google Sheets as sources; Email, Telegram, PDF reports as actions |
| 3 | Ensure automation reliability through sandbox testing | 100% of automations pass dry-run validation before deployment |
| 4 | Provide a premium, modern UI/UX | Glassmorphic design, micro-animations, responsive layout |
| 5 | Implement robust admin controls | Full user management, audit logging, rate limiting |
| 6 | Support real-time AI conversation streaming | Token-by-token SSE streaming for chat responses |

---

## 4. System Architecture

```mermaid
graph TB
    subgraph Frontend["Frontend (React + Vite)"]
        UI[UI Components]
        Router[React Router v7]
        State[TanStack Query]
        Motion[Framer Motion]
        Flow[React Flow]
    end

    subgraph Backend["Backend (FastAPI + Python)"]
        API[REST API Layer]
        Auth[JWT Auth Module]
        LLM[LLM Integration]
        Sandbox[Sandbox Validator]
        Engine[Block Execution Engine]
        Scheduler[APScheduler]
        Admin[Admin Module]
    end

    subgraph Storage["Storage Layer"]
        DB[(SQLite Database)]
        FS[File System - CSV Uploads]
        Reports[Generated Reports]
    end

    subgraph External["External Services"]
        Groq[Groq API - LLaMA 3.3 70B]
        SMTP[SMTP Server - Gmail]
        TG[Telegram Bot API]
        GSheets[Google Sheets API]
    end

    UI --> API
    API --> Auth
    API --> LLM
    LLM --> Groq
    API --> Sandbox
    Sandbox --> Engine
    Scheduler --> Engine
    Engine --> SMTP
    Engine --> TG
    Engine --> GSheets
    API --> DB
    API --> FS
    Engine --> Reports
    Admin --> DB
```

### Architectural Pattern
- **Frontend**: Single Page Application (SPA) with client-side routing
- **Backend**: Monolithic FastAPI application with modular package structure
- **Database**: SQLite with SQLAlchemy ORM (suitable for single-server deployment)
- **Communication**: REST API + SSE (Server-Sent Events) for streaming
- **Task Scheduling**: In-process APScheduler with cron triggers

---

## 5. Technology Stack

### Frontend

| Technology | Version | Purpose |
|-----------|---------|---------|
| React | 18.3.1 | UI component framework |
| Vite | 6.3.5 | Build tool & dev server |
| React Router | 7.6.1 | Client-side routing |
| TanStack Query | 5.79.0 | Server state management & caching |
| Framer Motion | 12.12.1 | Animations & page transitions |
| React Flow | 11.11.4 | Visual workflow DAG editor |
| Lucide React | 0.511.0 | Icon library |
| Axios | 1.9.0 | HTTP client |

### Backend

| Technology | Version | Purpose |
|-----------|---------|---------|
| Python | 3.11+ | Core language |
| FastAPI | 0.115.12 | Async web framework |
| Uvicorn | 0.34.0 | ASGI server |
| SQLAlchemy | 2.0.48 | ORM & database toolkit |
| APScheduler | 3.10.4 | Cron-based job scheduling |
| Pydantic | v2 | Request/response validation |
| PyJWT | 2.10.1 | JSON Web Token authentication |
| Passlib + bcrypt | 1.7.4 / 4.0.1 | Password hashing |
| Cryptography | 44.0.2 | Fernet encryption for credentials |
| ReportLab | 4.3.1 | PDF report generation |
| HTTPX | 0.28.1 | Async HTTP client (for Telegram, LLM APIs) |
| Pandas | (runtime) | CSV/data manipulation |

### AI/ML

| Technology | Purpose |
|-----------|---------|
| Groq Cloud API | LLM inference (LLaMA 3.3 70B Versatile) |
| OpenAI API (optional) | Alternative LLM provider (GPT-4o-mini) |
| Ollama (optional) | Local LLM inference (LLaMA 3.1) |
| xAI (optional) | Alternative LLM provider (Grok Beta) |

---

## 6. Module Breakdown

### 6.1 Frontend Application

The frontend is a React SPA built with Vite. It follows a pages + components architecture.

#### Pages (11 total)

| Page | Route | Description |
|------|-------|-------------|
| `LandingPage` | `/` | Marketing landing page with feature highlights |
| `AuthPage` | `/login`, `/register` | Login/Register forms with showcase panel |
| `OnboardingPage` | `/onboarding` | 3-step guided setup (Welcome → Connect Data → Summary) |
| `HomePage` | `/home` | Automation creation form (Composer + File Dropzone) |
| `ChatPage` | `/chat` | AI Assistant — conversational automation builder |
| `DashboardPage` | `/dashboard` | Automation fleet management (cards, metrics, actions) |
| `WorkflowPage` | `/automation/:id` | React Flow visual workflow editor |
| `LogsPage` | `/logs/:id` | Execution log viewer for a specific automation |
| `SettingsPage` | `/settings` | API credentials management (SMTP, Telegram) |
| `ProfilePage` | `/profile` | User profile and account settings |
| `AdminPage` | `/admin` | Platform admin dashboard (admin-only) |

#### Key Components (14 total)

| Component | Purpose |
|-----------|---------|
| `LayoutShell` | Main app layout (Sidebar + Topbar + Content) |
| `Sidebar` | Navigation sidebar with brand lockup |
| `Topbar` | Top bar with search and user actions |
| `AuthPanel` | Login/Register form component |
| `AutomationComposer` | Natural language automation creation form |
| `FileDropzone` | Drag-and-drop CSV upload component |
| `AutomationCard` | Dashboard card for each automation |
| `DryRunPreview` | Sandbox test results and deploy confirmation |
| `WorkflowNode` | Custom React Flow node for workflow visualization |
| `ProofPanel` | Automation proof/details panel |
| `Modal` | Reusable modal dialog |
| `PageTransition` | Framer Motion page transition wrapper |
| `ToastProvider` | Toast notification system |
| `AdminShell` | Admin panel layout wrapper |

#### State Management
- **Server State**: TanStack Query (React Query) for all API calls with automatic caching, refetching, and optimistic updates.
- **Local State**: React `useState` / `useContext` for UI state (search, modals, form inputs).
- **Auth State**: JWT token stored in `localStorage`, managed via a custom `AuthContext`.

---

### 6.2 Backend API Server

The backend is a FastAPI application structured into the following packages:

```
autoflow-backend/
├── main.py                    # FastAPI app entry point
├── app/
│   ├── api/                   # REST API route handlers
│   │   ├── admin.py           # Admin-only endpoints
│   │   ├── audit.py           # Audit logging decorator
│   │   ├── automations.py     # CRUD for automations
│   │   ├── chat.py            # AI chat + streaming + deploy
│   │   ├── credentials.py     # Encrypted credential management
│   │   ├── deps.py            # Dependency injection (auth, DB)
│   │   ├── logs.py            # Execution log queries
│   │   └── router.py          # API router aggregation
│   ├── auth/                  # Authentication
│   │   ├── jwt_utils.py       # JWT create/verify, password hashing
│   │   └── routes.py          # /auth/register, /auth/login, /auth/me
│   ├── core/
│   │   └── config.py          # Pydantic Settings (env vars)
│   ├── db/
│   │   ├── database.py        # SQLAlchemy engine & session
│   │   ├── models.py          # 10 ORM models
│   │   └── schemas.py         # Pydantic request/response schemas
│   ├── llm/                   # AI/ML integration
│   │   ├── client.py          # Multi-provider LLM client
│   │   ├── conversation.py    # Turn-by-turn conversation handler
│   │   ├── extractor.py       # Intent extraction from NL
│   │   ├── prompts.py         # System prompt engineering
│   │   └── recipe_parser.py   # JSON recipe parsing
│   ├── sandbox/               # Isolated validation
│   │   ├── runner.py          # Subprocess sandbox executor
│   │   └── worker.py          # Sandbox worker script
│   ├── scheduler/             # Job scheduling
│   │   ├── setup.py           # APScheduler initialization
│   │   └── job_runner.py      # Job execution logic
│   ├── security/
│   │   └── encryption.py      # Fernet encrypt/decrypt
│   ├── services/              # Business logic services
│   ├── sse/                   # Server-Sent Events
│   └── templates/             # Automation template definitions
│       └── registry.py        # Template metadata registry
├── blocks/                    # Executable block modules
│   ├── sources/               # read_csv, read_google_sheet
│   ├── filters/               # 6 filter blocks
│   ├── actions/               # send_email, send_telegram, generate_pdf
│   └── outputs/               # write_log
└── engine/                    # Core execution engine
    ├── registry.py            # Block registry (metadata)
    └── runner.py              # Recipe execution orchestrator
```

---

### 6.3 AI/ML Engine (LLM Integration)

#### Multi-Provider Architecture
The LLM client supports **4 providers**, configurable via the `LLM_PROVIDER` environment variable:

| Provider | Model | Use Case |
|----------|-------|----------|
| `groq` | LLaMA 3.3 70B Versatile | Primary production LLM (fastest) |
| `openai` | GPT-4o-mini | Alternative cloud LLM |
| `ollama` | LLaMA 3.1 | Local/offline development |
| `xai` | Grok Beta | Alternative cloud LLM |
| `stub` | Deterministic rules | Zero-cost testing without API keys |

#### Conversational Flow

```mermaid
sequenceDiagram
    participant U as User
    participant FE as Frontend
    participant BE as Backend
    participant LLM as LLM Provider
    participant SB as Sandbox

    U->>FE: "Remind overdue customers every Monday"
    FE->>BE: POST /api/chat/stream (message + file)
    BE->>BE: Extract file metadata (columns, rows, samples)
    BE->>LLM: Stream chat completion with system prompt
    LLM-->>BE: Token stream (SSE)
    BE-->>FE: SSE: chunk by chunk
    Note over BE,LLM: AI asks clarifying questions (1 per turn)
    U->>FE: Provides missing info (email column, schedule)
    FE->>BE: POST /api/chat/stream (follow-up)
    LLM-->>BE: "READY: {recipe JSON}"
    BE->>SB: sandbox_test(recipe)
    SB-->>BE: SandboxResult(passed=true)
    BE-->>FE: SSE: {status: "ready", recipe: {...}}
    FE->>FE: Show DryRunPreview card
    U->>FE: Click "Deploy"
    FE->>BE: POST /api/chat/deploy
    BE->>BE: Create Job + Schedule cron
    BE-->>FE: {status: "deployed", automation: {id, name}}
```

#### System Prompt Engineering
The system prompt dynamically constructs available blocks from the Block Registry and instructs the LLM to:
1. Map any user request to `DATA SOURCE → FILTER → ACTION → SCHEDULE`
2. Never say "I can't do that" — all patterns fit the block model
3. Ask exactly ONE clarifying question per turn
4. Never ask about column names if a file is already uploaded (it can see them)
5. Output `READY: {JSON}` only when all four components are confirmed

#### Stub Mode
When no LLM API key is configured, the backend falls back to a deterministic **stub** that:
- Recognizes keywords: "remind", "overdue", "stock", "inventory", "report", "attendance"
- Follows a 2-turn pattern: Turn 1 = ask for details, Turn 2 = output READY
- Enables full end-to-end testing without incurring LLM costs

---

### 6.4 Block-Based Execution Engine

#### Block Registry
The engine uses a **pluggable block architecture** with 12 blocks across 4 categories:

| Category | Block Name | Description | Params |
|----------|-----------|-------------|--------|
| **Sources** | `read_csv` | Read data from uploaded CSV | `path` |
| | `read_google_sheet` | Read from Google Sheets URL | `url` |
| **Filters** | `filter_by_value_below` | Rows where column < threshold | `column`, `threshold` |
| | `filter_by_value_above` | Rows where column > threshold | `column`, `threshold` |
| | `filter_by_days_overdue` | Rows where date > N days ago | `date_column`, `days` |
| | `filter_by_status` | Exclude rows with specific status | `status_column`, `exclude_value` |
| | `filter_by_column_match` | Keep rows matching exact value | `column`, `value` |
| | `filter_by_date_equals_today` | Rows where date = today | `date_column` |
| **Actions** | `send_email` | Send email per matching row | `recipient_email_column`, `subject`, `message_template` |
| | `send_telegram` | Send Telegram message per row | `message_template`, `chat_id_column` |
| | `generate_pdf` | Generate PDF report & email | `title`, `recipient_email` |
| **Outputs** | `write_log` | Record execution to activity log | — |

#### Execution Flow
```
Recipe JSON → Engine Runner → For each step:
  1. Load block module dynamically (importlib)
  2. Inject credentials (SMTP, Telegram) from encrypted store
  3. Inject file path for source blocks
  4. Execute block function
  5. Pass DataFrame/results through pipeline context
  6. Log results and track sent/skipped/error counts
```

#### Credential Injection
The engine automatically injects credentials at runtime:
- **send_email**: Loads SMTP credentials from user's encrypted credential store (or falls back to system `.env`)
- **send_telegram**: Loads Telegram bot token from encrypted store
- **generate_pdf**: Loads SMTP for email delivery of the PDF
- Gmail App Passwords with spaces are automatically cleaned (16-char format)

---

### 6.5 Scheduler & Job Runner

| Component | Technology | Purpose |
|-----------|-----------|---------|
| Scheduler | APScheduler 3.10.4 | In-process cron job scheduler |
| Job Store | SQLite (via APScheduler) | Persistent job storage |
| Timezone | Asia/Kolkata (configurable) | Schedule timezone |

#### Lifecycle
1. **Bootstrap**: On server start, `scheduler_service.bootstrap_from_database()` loads all active jobs from the database and registers their cron triggers.
2. **Add Job**: When an automation is deployed, a cron trigger is created from the recipe's schedule (e.g., `{"type": "cron", "day_of_week": "mon", "hour": 9, "minute": 0}`).
3. **Execute**: At trigger time, `job_runner.py` loads the job, fetches user credentials, and calls `engine.runner.execute_recipe()`.
4. **Log**: Results are written to `execution_logs` table with sent/skipped/error counts and full log text.
5. **Pause/Resume/Delete**: Jobs can be paused (cron removed but state kept), resumed (cron re-added), or soft-deleted.

---

### 6.6 Admin Panel

The admin panel provides platform-wide oversight with:

| Feature | Endpoint | Description |
|---------|----------|-------------|
| Platform Overview | `GET /admin/overview` | Total users, active/suspended, automation counts, 24h execution stats |
| User Management | `GET/PATCH /admin/users` | List users, suspend, unsuspend, promote to admin |
| Automation Oversight | `GET/PATCH/DELETE /admin/automations` | View all automations, pause, resume, force-run, delete |
| Execution Logs | `GET /admin/logs` | View all execution logs across all users |
| Template Management | `GET/POST/PATCH /admin/templates` | Create, update, version automation templates |
| Audit Trail | `GET /admin/audit` | Full audit log of all admin actions with before/after snapshots |
| Rate Limits | `GET /admin/rate-limits` | View/manage per-user rate limit overrides |
| Announcements | `POST /admin/broadcast/banner` | Create platform-wide announcements |
| Health Checks | `GET /admin/health`, `GET /admin/health/storage` | Server health, scheduler status, DB size |

#### Audit Logging
Every admin action is logged via an `@audit` decorator that captures:
- Admin user ID
- Action type (SUSPEND_USER, DELETE_AUTOMATION, etc.)
- Resource type and ID
- Before/after JSON snapshots
- IP address and User-Agent
- Timestamp

---

## 7. Database Schema

The application uses **10 SQLAlchemy ORM models** mapped to SQLite:

```mermaid
erDiagram
    User ||--o{ Job : owns
    User ||--o{ Credential : stores
    User ||--o{ ExecutionLog : generates
    User ||--o{ Conversation : has
    Job ||--o{ ExecutionLog : produces

    User {
        string id PK
        string email UK
        string hashed_password
        string role
        boolean is_active
        datetime created_at
        datetime suspended_at
    }

    Job {
        string id PK
        string user_id FK
        string name
        text sentence
        string template
        json parameters_json
        string status
        string data_source_type
        text data_source_path
        string cron_expression
        string scheduler_job_id UK
        datetime created_at
        datetime updated_at
        datetime last_run
        datetime next_run
        datetime deleted_at
    }

    ExecutionLog {
        int id PK
        string job_id FK
        string user_id FK
        datetime run_at
        int sent_count
        int skipped_count
        int error_count
        int duration_ms
        string status
        string triggered_by
        string summary
        text log_text
    }

    Credential {
        string id PK
        string user_id FK
        string service
        string key_name
        text encrypted_value
        datetime created_at
    }

    Conversation {
        string id PK
        string user_id FK
        json messages
        text file_path
        json file_metadata
        string status
        string automation_id
        datetime created_at
        datetime updated_at
    }

    File {
        string id PK
        string user_id FK
        string filename
        text file_path
        int row_count
        text columns
        text sample_rows
        datetime created_at
    }

    Template {
        string id PK
        string name UK
        string display_name
        string description
        text prompt_hint
        json required_params
        text script_path
        int version
        boolean is_active
    }

    AdminAuditLog {
        string id PK
        string admin_user_id FK
        string action_type
        string resource_type
        string resource_id
        json before_snapshot
        json after_snapshot
        string ip_address
        text user_agent
        datetime performed_at
        text notes
    }

    PlatformMetrics {
        string id PK
        datetime recorded_at
        int active_users_today
        int jobs_run_today
        int jobs_error_today
        int llm_calls_1h
        float llm_success_rate_1h
        float llm_avg_latency_ms_1h
        float sandbox_pass_rate_1h
        int active_jobs_total
        int paused_jobs_total
        int db_size_bytes
    }

    Announcement {
        string id PK
        text message
        string type
        string created_by FK
        datetime created_at
        datetime expires_at
        boolean is_active
    }

    RateLimitOverride {
        string user_id PK-FK
        int daily_automations
        int hourly_llm_calls
        int manual_triggers_hour
        string granted_by FK
        datetime granted_at
        datetime expires_at
    }
```

---

## 8. API Inventory

### Authentication (`/auth`)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/auth/register` | Create new user account | None |
| POST | `/auth/login` | Login and receive JWT | None |
| GET | `/auth/me` | Get current user profile | JWT |

### Automations (`/api/automations`)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/automations/create` | Create automation via NL + file | JWT |
| GET | `/api/automations` | List user's automations | JWT |
| GET | `/api/automations/{id}` | Get specific automation | JWT |
| PATCH | `/api/automations/{id}/modify` | Modify automation via NL | JWT |
| POST | `/api/automations/{id}/replace-file` | Replace data source CSV | JWT |
| POST | `/api/automations/{id}/run` | Trigger manual execution | JWT |
| PATCH | `/api/automations/{id}/pause` | Pause automation | JWT |
| PATCH | `/api/automations/{id}/resume` | Resume automation | JWT |
| DELETE | `/api/automations/{id}` | Soft-delete automation | JWT |

### Chat (`/api/chat`)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/chat` | Send message (non-streaming) | JWT |
| POST | `/api/chat/stream` | Send message (SSE streaming) | JWT |
| POST | `/api/chat/deploy` | Deploy a ready recipe | JWT |
| GET | `/api/chat/history` | List user's conversations | JWT |
| GET | `/api/chat/{id}` | Get full conversation | JWT |
| POST | `/api/chat/{id}/undo` | Undo last message pair | JWT |

### Credentials (`/api/credentials`)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/credentials` | List user's credentials | JWT |
| POST | `/api/credentials` | Store encrypted credential | JWT |
| DELETE | `/api/credentials/{id}` | Delete a credential | JWT |

### Logs (`/api/logs`)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/logs/{job_id}` | Get execution logs for a job | JWT |

### Admin (`/admin`) — All require admin role

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/admin/overview` | Platform overview statistics |
| GET | `/admin/users` | List all users |
| GET | `/admin/users/{id}` | Get user details |
| PATCH | `/admin/users/{id}/suspend` | Suspend user |
| PATCH | `/admin/users/{id}/unsuspend` | Unsuspend user |
| PATCH | `/admin/users/{id}/promote` | Promote user to admin |
| GET | `/admin/automations` | List all automations |
| PATCH | `/admin/automations/{id}/pause` | Pause any automation |
| PATCH | `/admin/automations/{id}/resume` | Resume any automation |
| POST | `/admin/automations/{id}/run` | Force-run any automation |
| DELETE | `/admin/automations/{id}` | Delete any automation |
| GET | `/admin/logs` | List all execution logs |
| GET | `/admin/templates` | List templates |
| POST | `/admin/templates` | Create template |
| PATCH | `/admin/templates/{id}` | Update template |
| GET | `/admin/audit` | View audit trail |
| GET | `/admin/rate-limits` | View rate limits |
| POST | `/admin/broadcast/banner` | Create announcement |
| GET | `/admin/health` | Health check |
| GET | `/admin/health/storage` | Storage health |

**Total API Endpoints: 32**

---

## 9. Security Architecture

### Authentication & Authorization

| Layer | Implementation |
|-------|---------------|
| Password Hashing | bcrypt via Passlib with automatic rehashing |
| Token Format | JWT (HS256) with user ID + role claims |
| Token Expiry | 24 hours (configurable) |
| Role-Based Access | `user` and `admin` roles |
| Admin Guard | `get_current_admin()` dependency checks `role == "admin"` |
| Account Suspension | Suspended users receive HTTP 403; their automations are auto-paused |

### Credential Security

| Layer | Implementation |
|-------|---------------|
| Encryption | Fernet symmetric encryption (AES-128-CBC) |
| Key Storage | `AUTOFLOW_ENC_KEY` environment variable |
| At-Rest | Credentials stored as Fernet-encrypted ciphertext in DB |
| In-Transit | Decrypted only at execution time, never sent to frontend |
| Per-User Isolation | Credentials are scoped to `user_id` with unique constraint on `(user_id, service, key_name)` |

### CORS & Network

| Layer | Implementation |
|-------|---------------|
| CORS Origins | Configurable whitelist (default: `localhost:3000`, `localhost:5173`) |
| HTTPS | Enforced in production via reverse proxy |
| Input Validation | Pydantic v2 schema validation on all request bodies |
| File Upload Limits | 5 MB maximum per CSV upload |
| File Type Validation | Only `.csv` extensions accepted |

### Sandbox Isolation

| Layer | Implementation |
|-------|---------------|
| Execution | Subprocess with `SANDBOX_MODE=true` environment variable |
| Timeout | 10-second hard timeout |
| Isolation | Separate Python process, no shared memory |
| Dry Run | Actions produce `would_send` results instead of actual sends |

---

## 10. UI/UX Design

### Design System

| Token | Value | Usage |
|-------|-------|-------|
| Background | Alabaster Cream `#FAF8F5` | Page backgrounds |
| Brand Accent | Sunset Terracotta `#E05C3E` | Buttons, links, active states |
| Brand Light | `#F4845F` | Hover states, gradients |
| Success | Sage Green `#4E8E64` | Active status, success toasts |
| Danger | Rust Red `#D1533B` | Errors, destructive actions |
| Text Primary | Warm Stone Charcoal `#2E2A27` | Headings, body text |
| Text Muted | `#8A7F76` | Captions, secondary text |
| Border | `#EDE8E3` | Card borders, dividers |
| Panel BG | `rgba(255,255,255,0.75)` | Cards, sidebar (glassmorphism) |
| Shadow (Brand) | `0 4px 16px rgba(224,92,62,0.18)` | Brand element elevation |
| Border Radius (SM) | `10px` | Buttons, chips |
| Border Radius (LG) | `18px` | Cards, panels |

### Interaction Design

| Feature | Implementation |
|---------|---------------|
| Page Transitions | Framer Motion fade + slide (y: 15px → 0) |
| Card Hover | `whileHover={{ y: -5 }}` with elevated shadow |
| Button Hover | `translateY(-2px)` with brightness increase |
| Typing Indicator | 3-dot bounce animation (CSS keyframes) |
| Chat Sidebar | CSS Grid column transition (0px → 300px) with opacity fade |
| Onboarding Steps | AnimatePresence with slide-in/out per step |
| Toast Notifications | Slide-in from top-right with auto-dismiss |
| Dropzone | Dashed border with color shift on drag-over |

---

## 11. Existing Features Summary

### For Users

| # | Feature | Description |
|---|---------|-------------|
| 1 | **Conversational AI Builder** | Create automations by chatting with an AI assistant in natural language |
| 2 | **Structured Creator Form** | Alternative form-based automation creation (HomePage) |
| 3 | **CSV Upload & Analysis** | Upload CSV files; system auto-detects columns and sample data |
| 4 | **Google Sheets Integration** | Provide a Google Sheets URL as data source |
| 5 | **Real-Time Streaming** | AI responses stream token-by-token via SSE |
| 6 | **Sandbox Dry Run** | Every automation is tested before deployment |
| 7 | **Visual Workflow Editor** | React Flow DAG showing the automation pipeline |
| 8 | **Automation Dashboard** | Manage all automations: run, pause, resume, delete |
| 9 | **Execution Logs** | View detailed logs per automation run |
| 10 | **Credential Vault** | Securely store SMTP and Telegram credentials |
| 11 | **Email Notifications** | Send per-row emails via Gmail SMTP |
| 12 | **Telegram Notifications** | Send per-row Telegram messages |
| 13 | **PDF Report Generation** | Auto-generate and email PDF reports |
| 14 | **Conversation History** | View and resume past AI conversations |
| 15 | **Message Undo** | Undo the last message pair in a conversation |
| 16 | **Voice Input** | Microphone input for chat messages |
| 17 | **File Replace** | Swap the CSV data source of an existing automation |

### For Admins

| # | Feature | Description |
|---|---------|-------------|
| 1 | **Platform Dashboard** | Overview metrics (users, automations, executions, failures) |
| 2 | **User Management** | Suspend, unsuspend, promote users |
| 3 | **Automation Oversight** | View, pause, resume, force-run, delete any automation |
| 4 | **Execution Log Viewer** | View all execution logs across the platform |
| 5 | **Template Management** | Create, update, version automation templates |
| 6 | **Audit Trail** | Full log of every admin action with before/after snapshots |
| 7 | **Rate Limiting** | Per-user overrides for daily automations, LLM calls, manual triggers |
| 8 | **Announcements** | Broadcast platform-wide banners |
| 9 | **Health Monitoring** | Server health, scheduler status, DB storage metrics |

---

## 12. Planned Feature: Gmail OTP Verification

### Overview
Add email-based OTP (One-Time Password) verification during user registration to ensure that the provided email address is valid and owned by the user.

### User Flow

```mermaid
sequenceDiagram
    participant U as User
    participant FE as Frontend
    participant BE as Backend
    participant Gmail as Gmail SMTP

    U->>FE: Fill registration form (email, password)
    FE->>BE: POST /auth/register
    BE->>BE: Create user (is_verified = false)
    BE->>BE: Generate 6-digit OTP + store with expiry (10 min)
    BE->>Gmail: Send OTP email
    BE-->>FE: {status: "pending_verification", user_id}
    FE->>FE: Show OTP input screen
    U->>FE: Enter 6-digit OTP
    FE->>BE: POST /auth/verify-otp {user_id, otp}
    BE->>BE: Validate OTP + mark is_verified = true
    BE-->>FE: {access_token, token_type: "bearer"}
    FE->>FE: Redirect to /onboarding
```

### Backend Changes

#### New Database Columns (User model)
```python
is_verified: Mapped[bool] = mapped_column(Boolean, default=False)
otp_code: Mapped[str | None] = mapped_column(String(6), nullable=True)
otp_expires_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
```

#### New Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/verify-otp` | Verify OTP and activate account |
| POST | `/auth/resend-otp` | Resend a new OTP (rate-limited to 1/min) |

#### OTP Generation Logic
```python
import secrets
otp = str(secrets.randbelow(900000) + 100000)  # 6-digit code
expires_at = datetime.now(UTC) + timedelta(minutes=10)
```

#### Email Template
A branded HTML email with the OTP code, styled to match the AutoFlow design system.

### Frontend Changes
- New `OTPVerificationScreen` component shown after registration
- 6-digit input with auto-focus and auto-submit
- "Resend OTP" button with 60-second cooldown timer
- Error handling for expired/invalid OTP

### Security Considerations
- OTP expires after **10 minutes**
- Maximum **5 failed attempts** before account lockout (15 min cooldown)
- Rate limit: **1 resend per minute**
- OTP is cleared from DB after successful verification
- Unverified accounts are auto-deleted after **24 hours**

---

## 13. Planned Feature: Forgot Password

### Overview
Allow users to reset their password via an email-based verification flow.

### User Flow

```mermaid
sequenceDiagram
    participant U as User
    participant FE as Frontend
    participant BE as Backend
    participant Gmail as Gmail SMTP

    U->>FE: Click "Forgot Password?" on login page
    FE->>FE: Show email input form
    U->>FE: Enter registered email
    FE->>BE: POST /auth/forgot-password {email}
    BE->>BE: Generate reset token (UUID) + store with expiry (30 min)
    BE->>Gmail: Send reset link email
    BE-->>FE: {message: "Reset link sent"}
    FE->>FE: Show confirmation message

    U->>FE: Click link in email → /reset-password?token=xxx
    FE->>FE: Show new password form
    U->>FE: Enter new password + confirm
    FE->>BE: POST /auth/reset-password {token, new_password}
    BE->>BE: Validate token + update password hash
    BE-->>FE: {message: "Password reset successful"}
    FE->>FE: Redirect to /login
```

### Backend Changes

#### New Database Model
```python
class PasswordResetToken(Base):
    __tablename__ = "password_reset_tokens"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    user_id: Mapped[str] = mapped_column(ForeignKey("users.id"))
    token: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow)
    expires_at: Mapped[datetime] = mapped_column(DateTime)
    used: Mapped[bool] = mapped_column(Boolean, default=False)
```

#### New Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/forgot-password` | Send password reset email |
| POST | `/auth/reset-password` | Reset password using token |

### Frontend Changes
- "Forgot Password?" link on login page
- Email input form (ForgotPasswordPage)
- New password form (ResetPasswordPage) at `/reset-password?token=xxx`
- Success/error feedback with auto-redirect to login

### Security Considerations
- Reset token expires after **30 minutes**
- Token is a **cryptographically random UUID**
- One-time use: token is marked `used = true` after reset
- Previous active tokens are invalidated when a new one is requested
- Generic response: "If an account with that email exists, a reset link has been sent" (prevents email enumeration)
- Password requirements: minimum 8 characters, at least 1 uppercase, 1 number

---

## 14. Planned Feature: Post-Deployment Data Querying

### Overview
After a user creates and deploys an automation, they should be able to **ask natural language questions about their data** directly within the automation's conversation or a dedicated query interface. For example:
- "Who all have not paid yet?"
- "Who has the highest pending amount?"
- "Show me students with attendance below 50%"
- "How many customers were reminded last week?"

This transforms AutoFlow from a "set-and-forget" automation tool into an **interactive data intelligence platform**.

### Architecture

```mermaid
graph TB
    subgraph User Interface
        Chat[Chat Page / Automation Detail]
        Query[Query Input Box]
    end

    subgraph Backend
        QRouter[Query Router]
        QEngine[Query Engine]
        LLM[LLM - NL to Pandas]
        DataLoader[Data Loader]
    end

    subgraph Data Sources
        CSV[Uploaded CSV]
        GSheets[Google Sheets]
        Logs[Execution Logs]
    end

    Query --> QRouter
    QRouter --> LLM
    LLM --> QEngine
    QEngine --> DataLoader
    DataLoader --> CSV
    DataLoader --> GSheets
    DataLoader --> Logs
    QEngine --> Chat
```

### Implementation Strategy

#### Phase 1: NL-to-Pandas Query Engine
The LLM translates user questions into Pandas operations:

```
User: "Who has the highest pending money?"
  ↓ LLM translates to:
df[df['payment_status'] != 'paid'].nlargest(1, 'amount')[['name', 'amount', 'payment_status']]
  ↓ Engine executes safely
Result: "Ravi Kumar has the highest pending amount: ₹45,000 (status: overdue)"
```

#### Backend Changes

##### New Endpoint
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/automations/{id}/query` | Ask a NL question about the automation's data |
| POST | `/api/chat/query` | Ask a question in the context of a conversation |

##### Query Engine Module (`app/query/engine.py`)
```python
class QueryEngine:
    def execute_query(self, question: str, data_path: str, context: dict) -> QueryResult:
        """
        1. Load the automation's data source (CSV or Google Sheet)
        2. Send the question + column metadata to LLM
        3. LLM returns a Pandas expression (validated/sanitized)
        4. Execute expression in sandboxed environment
        5. Format result into natural language
        """
```

##### LLM Prompt for Data Queries
```
You are a data analyst assistant. The user has a dataset with these columns:
{columns_with_types}

Sample data:
{first_5_rows}

The user asks: "{question}"

Respond with:
1. A Python Pandas expression to answer the question
2. A natural language summary of the result

RULES:
- Only use columns that exist in the dataset
- Never use exec(), eval(), import, or os
- Only use pandas operations: filter, sort, groupby, nlargest, nsmallest, value_counts, sum, mean
- Return the expression as: QUERY: df[...]
```

##### Sandbox Execution
All generated Pandas queries are executed inside the existing sandbox (subprocess with timeout) to prevent:
- Code injection attacks
- Infinite loops
- Memory exhaustion

##### Query Result Model
```python
class QueryResult(BaseModel):
    question: str
    answer: str           # Natural language answer
    data: list[dict]      # Tabular result (for frontend table rendering)
    row_count: int
    query_expression: str # The Pandas expression used (for transparency)
```

### Frontend Changes

#### In Automation Detail View (WorkflowPage)
- New "Ask about your data" section below the workflow visualization
- Text input with sample questions as suggestion chips
- Results displayed as:
  - Natural language answer (highlighted card)
  - Data table (if result has multiple rows)
  - "Based on data last updated: [timestamp]"

#### In Chat Page (Post-Deployment)
- After an automation is deployed, the conversation remains active
- User can ask follow-up data questions in the same chat thread
- AI responds with answers + optional table visualization

#### Sample Interaction
```
User: "Who all haven't paid yet?"
AI: "Based on your payment data (last updated 2 hours ago):
     3 customers have not paid yet:
     
     | Name        | Amount  | Due Date   | Status  |
     |-------------|---------|------------|---------|
     | Ravi Kumar  | ₹45,000 | 2026-05-01 | overdue |
     | Priya Singh | ₹28,000 | 2026-05-10 | pending |
     | Amit Patel  | ₹15,000 | 2026-05-15 | pending |
     
     Total pending: ₹88,000"

User: "Send a reminder to all of them right now"
AI: "Done! I've triggered a manual run of your Overdue Payment Reminder automation. 
     3 reminders have been sent."
```

### Query Types Supported

| Category | Example Questions |
|----------|------------------|
| **Filtering** | "Who hasn't paid?", "Students below 60% attendance" |
| **Aggregation** | "Total pending amount", "Average attendance" |
| **Ranking** | "Who has the highest bill?", "Top 5 customers by amount" |
| **Counting** | "How many customers were reminded?", "Count of overdue items" |
| **Comparison** | "Compare paid vs unpaid", "This week vs last week" |
| **Status Check** | "Is Ravi's payment still pending?", "Did the reminder go out today?" |
| **Combined** | "Who has pending amount above ₹20,000 and hasn't been contacted?" |

### Security Considerations
- All queries run in sandbox (same as automation validation)
- No raw Python eval — only whitelisted Pandas operations
- 5-second timeout per query
- Rate limit: 20 queries per hour per user
- Data access scoped to user's own automations only

---

## 15. Non-Functional Requirements

| Requirement | Target | Implementation |
|------------|--------|---------------|
| **Response Time** | API < 200ms, LLM stream start < 2s | FastAPI async, streaming SSE |
| **Availability** | 99.5% uptime | Systemd service, auto-restart |
| **Scalability** | 100 concurrent users | Uvicorn workers, async I/O |
| **Data Integrity** | Zero data loss | SQLite WAL mode, transaction commits |
| **Security** | OWASP Top 10 compliance | Input validation, encryption, JWT |
| **Accessibility** | WCAG 2.1 AA | Semantic HTML, ARIA labels, keyboard nav |
| **Browser Support** | Chrome, Firefox, Safari, Edge (latest 2 versions) | Modern CSS, ES6+ |
| **Mobile Responsive** | Usable on 768px+ | CSS media queries, flexible grid |

---

## 16. Testing Strategy

| Layer | Tool | Scope |
|-------|------|-------|
| **Unit Tests** | pytest | Block functions, LLM extractor, encryption, schemas |
| **Integration Tests** | pytest + httpx | API endpoints, auth flow, CRUD operations |
| **Sandbox Tests** | Custom runner | Every automation recipe before deployment |
| **Frontend** | Manual | Page navigation, form validation, responsive layout |
| **E2E** | Manual | Full user journey: register → create automation → view logs |

### Existing Test Files
- `test_fastapi.py` — API endpoint tests
- `test_deploy.py` — Deployment flow tests
- `test_engine_fix.py` — Engine execution tests
- `test_sandbox_run.py` / `test_sandbox_run2.py` — Sandbox validation tests
- `test_schemas.py` / `test_schemas2.py` — Pydantic schema validation

---

## 17. Deployment Strategy

### Development
```bash
# Backend
cd autoflow-backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000

# Frontend
cd autoflow-frontend
npm install
npm run dev  # Vite dev server on port 5173
```

### Production (Planned)
| Component | Strategy |
|-----------|----------|
| Backend | Uvicorn behind Nginx reverse proxy |
| Frontend | Vite build → static files served by Nginx |
| Database | SQLite (single server) or PostgreSQL (multi-server) |
| SSL | Let's Encrypt via Certbot |
| Process Manager | systemd or PM2 |
| Environment | `.env` file with production secrets |

---

## 18. Future Scope

| # | Feature | Priority | Description |
|---|---------|----------|-------------|
| 1 | **WhatsApp Integration** | High | Send notifications via WhatsApp Business API |
| 2 | **Webhook Triggers** | Medium | Allow automations to be triggered by external webhooks |
| 3 | **Multi-Language Support** | Medium | UI internationalization (Hindi, Spanish, etc.) |
| 4 | **Team Workspaces** | Medium | Shared automations within a team |
| 5 | **Automation Marketplace** | Low | Share and discover community automation templates |
| 6 | **Mobile App** | Low | React Native companion app |
| 7 | **PostgreSQL Migration** | High | Scale beyond single-server SQLite |
| 8 | **OAuth 2.0** | Medium | Google/GitHub social login |
| 9 | **Execution Retries** | High | Automatic retry on transient failures |
| 10 | **Data Visualization** | Medium | Charts and graphs from automation data |

---

## 19. References

| Resource | URL |
|----------|-----|
| FastAPI Docs | https://fastapi.tiangolo.com |
| SQLAlchemy 2.0 | https://docs.sqlalchemy.org/en/20/ |
| React 18 | https://react.dev |
| React Flow | https://reactflow.dev |
| Framer Motion | https://www.framer.com/motion/ |
| APScheduler | https://apscheduler.readthedocs.io |
| Groq API | https://console.groq.com/docs |
| Pydantic v2 | https://docs.pydantic.dev/latest/ |
| TanStack Query | https://tanstack.com/query/latest |

---

> **Document Status**: This PRD is a living document. All sections marked "Planned Feature" are subject to change based on implementation feedback and project timeline.
