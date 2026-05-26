**AutoFlow**

Admin Panel --- Product Requirements Document

Complete specification for platform administration, user governance,

system health monitoring, audit logging, and operational controls.

Final Year Engineering Project · 2025--2026 · Confidential

**1. Admin Panel Overview**

The AutoFlow Admin Panel is a secured, role-gated internal dashboard
accessible only to users with the admin role. It is the operational
command centre for the platform --- giving platform operators full
visibility and control over every user, automation, execution,
credential, and system event across the entire AutoFlow SaaS.

Unlike the regular user interface --- which is scoped strictly to a
single user\'s own automations --- the Admin Panel operates across all
tenants. Every action in the Admin Panel is logged to an immutable audit
trail.

+-----------------------------------------------------------------------+
| Access: Only users with role = admin in the JWT can reach /admin/\*   |
| endpoints                                                             |
|                                                                       |
| Scope: Full platform-wide visibility --- all users, jobs, logs,       |
| credentials, templates                                                |
|                                                                       |
| Audit: Every admin action is recorded in the admin_audit_log table    |
|                                                                       |
| UI: Separate admin React app or protected /admin route in the same    |
| frontend                                                              |
|                                                                       |
| Auth: Same JWT-based auth as main app; admin role checked on every    |
| request                                                               |
+-----------------------------------------------------------------------+

**2. Admin Personas and Access Levels**

**2.1 Super Admin**

The person(s) who own and operate the AutoFlow platform. Has access to
every feature of the admin panel including the ability to promote other
users to admin, view encryption key usage logs, and run platform-wide
diagnostics.

  ------------------ ----------------------------------------------------
  **Attribute**      **Detail**

  Who                AutoFlow founding team / CTO

  Access level       All admin features including role management

  Typical actions    Investigate outages, promote users, view audit
                     trails, manage templates

  Count              1--3 people maximum
  ------------------ ----------------------------------------------------

**2.2 Operations Admin**

A team member responsible for day-to-day platform health. Can view
users, automations, logs, and metrics. Cannot change user roles or
access encryption settings.

  ------------------ ----------------------------------------------------
  **Attribute**      **Detail**

  Who                Customer support lead, DevOps engineer

  Access level       Read-only on most data; can suspend users and pause
                     jobs

  Typical actions    Respond to user complaints, investigate failed jobs,
                     check system health

  Count              2--5 people
  ------------------ ----------------------------------------------------

**3. Admin Features --- Complete List**

**3.1 Feature Map**

  --------------- ------------------ -------------- ------------------------------
  **Category**    **Feature**        **Priority**   **Description**

  User Management View all users     P0             Full list with search, filter,
                                                    pagination

  User Management View user detail   P0             Profile, automations, logs,
                                                    credentials summary

  User Management Suspend /          P0             Immediately halts all jobs;
                  unsuspend user                    reversible

  User Management Delete user + data P1             Hard delete with cascade;
                                                    requires confirmation

  User Management Promote to admin   P1             Super admin only; adds admin
                                                    role to JWT

  User Management Force password     P1             Marks account for mandatory
                  reset                             reset on next login

  User Management Impersonate user   P2             See what the user sees; no
                  (view only)                       write access

  Automation Mgmt View all           P0             Across all users; filter by
                  automations                       template, status

  Automation Mgmt Pause any          P0             Emergency stop for a
                  automation                        misbehaving job

  Automation Mgmt Delete any         P1             With full audit record
                  automation                        

  Automation Mgmt View automation    P0             Inspect what parameters a job
                  JSON params                       is running with

  Execution Logs  View all execution P0             Cross-user log search with
                  logs                              filters

  Execution Logs  Export logs to CSV P1             For audit and compliance
                                                    reporting

  Execution Logs  View failed        P0             Quick-filter for all
                  executions                        error-count \> 0 runs

  Template        View all templates P0             Name, version, active status,
  Registry                                          usage count

  Template        Add new template   P1             Upload script + define schema
  Registry                                          in UI

  Template        Enable / disable   P0             Toggle without deleting;
  Registry        template                          existing jobs unaffected

  Template        Edit template      P1             Display name, description,
  Registry        metadata                          prompt hint

  System Health   Dashboard with     P0             Jobs run today, active users,
                  KPIs                              error rate, LLM latency

  System Health   Scheduler status   P0             How many jobs running,
                                                    pending, paused

  System Health   LLM call metrics   P0             Success rate, retry rate, avg
                                                    latency last 24h

  System Health   Sandbox metrics    P0             Pass rate, failure rate,
                                                    timeout rate

  System Health   Alert              P1             Set thresholds; email admin on
                  configuration                     breach

  Audit Log       View all admin     P0             Who did what, when, on which
                  actions                           resource

  Audit Log       Filter by admin    P0             Trace actions by a specific
                  user                              admin

  Audit Log       Export audit log   P1             For compliance review

  Rate Limits     View per-user      P1             See who is close to rate
                  usage                             limits

  Rate Limits     Override user      P2             Grant higher limits to
                  limits                            specific accounts

  Broadcast       Send platform      P2             In-app banner message to all
                  announcement                      users

  Broadcast       Send email to all  P2             Maintenance notice, feature
                  users                             launch
  --------------- ------------------ -------------- ------------------------------

**4. Admin API Design**

All endpoints are prefixed with /admin. Every request must carry a valid
JWT with role = admin. A 403 Forbidden is returned for any request where
the decoded JWT does not carry this role.

**4.1 User Management Endpoints**

  ------------ ------------------------------------ ----------------------------------------
  **Method**   **Endpoint**                         **Response / Notes**

  GET          /admin/users                         Paginated list: { users\[\], total,
                                                    page, page_size }. Query params: search,
                                                    status, role, sort_by.

  GET          /admin/users/{user_id}               Full user detail: profile + stats
                                                    (automation count, last active, total
                                                    executions).

  PATCH        /admin/users/{user_id}/suspend       Sets is_active=false. All APScheduler
                                                    jobs for user are paused. Returns
                                                    updated user.

  PATCH        /admin/users/{user_id}/unsuspend     Sets is_active=true. Jobs are resumed.
                                                    Returns updated user.

  DELETE       /admin/users/{user_id}               Hard delete. Cascades: automations,
                                                    logs, credentials. Body must include {
                                                    confirm: true }.

  PATCH        /admin/users/{user_id}/promote       Sets role=admin. Super admin only.
                                                    Returns updated user.

  POST         /admin/users/{user_id}/force-reset   Marks account for mandatory password
                                                    reset on next login. Sends reset email.

  GET          /admin/users/{user_id}/automations   All automations belonging to this user.

  GET          /admin/users/{user_id}/logs          Execution logs for all of this user\'s
                                                    jobs.
  ------------ ------------------------------------ ----------------------------------------

**4.2 Automation Management Endpoints**

  ------------ ------------------------------------ ----------------------------------------
  **Method**   **Endpoint**                         **Response / Notes**

  GET          /admin/automations                   All automations across platform. Filter:
                                                    template, status, user_id, date range.

  GET          /admin/automations/{job_id}          Full automation detail including JSON
                                                    params and full execution history.

  PATCH        /admin/automations/{job_id}/pause    Emergency pause. Logs reason in audit
                                                    trail.

  PATCH        /admin/automations/{job_id}/resume   Resumes paused job.

  DELETE       /admin/automations/{job_id}          Hard delete. Removes from scheduler and
                                                    DB.
  ------------ ------------------------------------ ----------------------------------------

**4.3 Execution Log Endpoints**

  ------------ ---------------------- ------------------------------------------
  **Method**   **Endpoint**           **Response / Notes**

  GET          /admin/logs            All execution logs. Filter: job_id,
                                      user_id, date range, has_errors.
                                      Paginated.

  GET          /admin/logs/{log_id}   Full log record including log_text (full
                                      output).

  GET          /admin/logs/failed     Quick filter: all runs where error_count
                                      \> 0. Sorted by recency.

  GET          /admin/logs/export     Returns CSV file of logs matching query
                                      filters.
  ------------ ---------------------- ------------------------------------------

**4.4 Template Registry Endpoints**

  ------------ -------------------------------- ------------------------------------------
  **Method**   **Endpoint**                     **Response / Notes**

  GET          /admin/templates                 All templates: name, version, is_active,
                                                usage_count, created_at.

  GET          /admin/templates/{template_id}   Full template detail: schema, prompt_hint,
                                                script_path, version history.

  POST         /admin/templates                 Create new template. Body: { name,
                                                display_name, prompt_hint, required_params
                                                JSON schema, script_path }.

  PATCH        /admin/templates/{template_id}   Update display_name, prompt_hint,
                                                is_active. Version is auto-incremented.

  DELETE       /admin/templates/{template_id}   Soft delete (is_active=false). Hard delete
                                                blocked if active jobs use this template.
  ------------ -------------------------------- ------------------------------------------

**4.5 System Health Endpoints**

  ------------ ------------------------- ---------------------------------------------
  **Method**   **Endpoint**              **Response / Notes**

  GET          /admin/health             Platform KPIs: active users today, jobs run
                                         today, error rate %, scheduler job count.

  GET          /admin/health/llm         LLM metrics: parse success rate, retry rate,
                                         avg latency (last 1h, 24h, 7d).

  GET          /admin/health/sandbox     Sandbox metrics: pass rate, failure rate,
                                         timeout count (last 1h, 24h, 7d).

  GET          /admin/health/scheduler   APScheduler state: running jobs, pending
                                         jobs, paused jobs, next 10 runs.

  GET          /admin/health/storage     SQLite size, row counts per table,
                                         oldest/newest records.
  ------------ ------------------------- ---------------------------------------------

**4.6 Audit Log Endpoints**

  ------------ ------------------------- ------------------------------------------
  **Method**   **Endpoint**              **Response / Notes**

  GET          /admin/audit              All admin actions. Filter: admin_user_id,
                                         action_type, resource_type, date range.

  GET          /admin/audit/{entry_id}   Full audit entry: who, what, when,
                                         resource_id, before/after snapshot.

  GET          /admin/audit/export       Export filtered audit log as CSV.
  ------------ ------------------------- ------------------------------------------

**4.7 Rate Limit and Broadcast Endpoints**

  ------------ ------------------------------ -----------------------------------------
  **Method**   **Endpoint**                   **Response / Notes**

  GET          /admin/rate-limits             All users with their current usage vs
                                              limits.

  PATCH        /admin/rate-limits/{user_id}   Override limits for a specific user.
                                              Body: { daily_automations,
                                              hourly_llm_calls }.

  POST         /admin/broadcast/banner        Set an in-app announcement banner. Body:
                                              { message, type: info\|warning\|critical,
                                              expires_at }.

  DELETE       /admin/broadcast/banner        Remove the current banner.

  POST         /admin/broadcast/email         Send email to all active users. Body: {
                                              subject, body_html }. Super admin only.
  ------------ ------------------------------ -----------------------------------------

**5. Admin Data Models**

**5.1 admin_audit_log Table**

Every action taken by any admin user is written to this table. It is
append-only --- no UPDATE or DELETE is ever run against it. It is the
single source of truth for platform governance.

  ----------------- ---------- ---------------------------------------------
  **Column**        **Type**   **Description**

  id                UUID       Primary key

  admin_user_id     UUID FK    The admin who performed the action

  action_type       TEXT       SUSPEND_USER, DELETE_AUTOMATION,
                               ADD_TEMPLATE, etc.

  resource_type     TEXT       user, automation, template, log, credential

  resource_id       UUID       ID of the affected resource

  before_snapshot   JSON       State of the resource before the action
                               (nullable)

  after_snapshot    JSON       State of the resource after the action
                               (nullable)

  ip_address        TEXT       Admin\'s IP at time of action

  user_agent        TEXT       Admin\'s browser/client

  performed_at      DATETIME   UTC timestamp, indexed

  notes             TEXT       Optional reason entered by admin (e.g. for
                               suspension)
  ----------------- ---------- ---------------------------------------------

**5.2 platform_metrics Table (Time-series)**

Snapshot metrics written every 5 minutes by a background job. Used to
power the health dashboard charts without querying main tables in real
time.

  ----------------------- ---------- ------------------------------------------
  **Column**              **Type**   **Description**

  id                      UUID       Primary key

  recorded_at             DATETIME   UTC timestamp of snapshot

  active_users_today      INTEGER    Count of users who created/ran an
                                     automation today

  jobs_run_today          INTEGER    Total executions today

  jobs_error_today        INTEGER    Executions with error_count \> 0 today

  llm_calls_1h            INTEGER    LLM calls in last 60 minutes

  llm_success_rate_1h     REAL       Fraction of LLM calls that returned valid
                                     JSON, last 1h

  llm_avg_latency_ms_1h   REAL       Average LLM response time, last 1h

  sandbox_pass_rate_1h    REAL       Sandbox pass fraction, last 1h

  active_jobs_total       INTEGER    Total APScheduler active jobs right now

  paused_jobs_total       INTEGER    Total paused jobs right now

  db_size_bytes           INTEGER    SQLite file size at snapshot time
  ----------------------- ---------- ------------------------------------------

**5.3 announcements Table**

  --------------- ---------- ---------------------------------------------
  **Column**      **Type**   **Description**

  id              UUID       Primary key

  message         TEXT       Banner text shown to all users

  type            TEXT       info \| warning \| critical

  created_by      UUID FK    Admin user who created it

  created_at      DATETIME   UTC

  expires_at      DATETIME   Automatically removed after this time

  is_active       BOOLEAN    Toggle; only one active banner at a time
  --------------- ---------- ---------------------------------------------

**5.4 rate_limit_overrides Table**

  ---------------------- ---------- ------------------------------------------
  **Column**             **Type**   **Description**

  user_id                UUID FK    The user receiving the override

  daily_automations      INTEGER    Custom daily creation limit (default: 10)

  hourly_llm_calls       INTEGER    Custom hourly LLM limit (default: 20)

  manual_triggers_hour   INTEGER    Custom Run Now limit per hour (default: 5)

  granted_by             UUID FK    Admin who granted the override

  granted_at             DATETIME   UTC

  expires_at             DATETIME   NULL = permanent override
  ---------------------- ---------- ------------------------------------------

**6. Audit Logging System**

**6.1 Design Principles**

-   **Append-only:** the audit log is never modified or deleted. It is a
    legal and operational record.

-   **Automatic:** every admin API endpoint triggers an audit write
    before returning. No manual logging required.

-   **Before/after snapshots:** mutations record the resource state
    before and after, enabling full diff review.

-   **IP + user agent capture:** every entry records where the action
    originated.

**6.2 Audited Action Types**

  --------------------- ------------------------------- ------------------ -------------------
  **Action Type**       **Trigger**                     **Records          **Records After?**
                                                        Before?**          

  SUSPEND_USER          PATCH /admin/users/{id}/suspend Yes                Yes
                                                        (is_active=true)   (is_active=false)

  UNSUSPEND_USER        PATCH                           Yes                Yes
                        /admin/users/{id}/unsuspend                        

  DELETE_USER           DELETE /admin/users/{id}        Yes (full profile) N/A (deleted)

  PROMOTE_USER          PATCH /admin/users/{id}/promote Yes (role=user)    Yes (role=admin)

  FORCE_RESET           POST                            No                 No (email sent
                        /admin/users/{id}/force-reset                      flag)

  PAUSE_AUTOMATION      PATCH                           Yes                Yes (status=paused)
                        /admin/automations/{id}/pause   (status=active)    

  DELETE_AUTOMATION     DELETE /admin/automations/{id}  Yes                N/A (deleted)

  ADD_TEMPLATE          POST /admin/templates           N/A (new)          Yes (new record)

  TOGGLE_TEMPLATE       PATCH /admin/templates/{id}     Yes (is_active)    Yes (updated)

  OVERRIDE_RATE_LIMIT   PATCH /admin/rate-limits/{id}   Yes (default       Yes (override)
                                                        limits)            

  POST_BROADCAST        POST /admin/broadcast/banner    No                 Yes (banner
                                                                           content)

  SEND_BULK_EMAIL       POST /admin/broadcast/email     No                 Yes (subject +
                                                                           preview)
  --------------------- ------------------------------- ------------------ -------------------

**6.3 Audit Log Middleware Implementation**

+-----------------------------------------------------------------------+
| \# middleware/audit.py                                                |
|                                                                       |
| from functools import wraps                                           |
|                                                                       |
| from db.audit import write_audit_entry                                |
|                                                                       |
| from fastapi import Request                                           |
|                                                                       |
| def audit(action_type: str, resource_type: str):                      |
|                                                                       |
| def decorator(func):                                                  |
|                                                                       |
| \@wraps(func)                                                         |
|                                                                       |
| async def wrapper(\*args, request: Request, \*\*kwargs):              |
|                                                                       |
| admin_id = request.state.user_id                                      |
|                                                                       |
| resource_id = kwargs.get(\'user_id\') or kwargs.get(\'job_id\') or    |
| kwargs.get(\'template_id\')                                           |
|                                                                       |
| before = await get_snapshot(resource_type, resource_id)               |
|                                                                       |
| result = await func(\*args, request=request, \*\*kwargs)              |
|                                                                       |
| after = await get_snapshot(resource_type, resource_id)                |
|                                                                       |
| write_audit_entry(                                                    |
|                                                                       |
| admin_user_id=admin_id,                                               |
|                                                                       |
| action_type=action_type,                                              |
|                                                                       |
| resource_type=resource_type,                                          |
|                                                                       |
| resource_id=resource_id,                                              |
|                                                                       |
| before_snapshot=before,                                               |
|                                                                       |
| after_snapshot=after,                                                 |
|                                                                       |
| ip_address=request.client.host,                                       |
|                                                                       |
| user_agent=request.headers.get(\'user-agent\', \'\'),                 |
|                                                                       |
| )                                                                     |
|                                                                       |
| return result                                                         |
|                                                                       |
| return wrapper                                                        |
|                                                                       |
| return decorator                                                      |
|                                                                       |
| \# Usage on any admin endpoint:                                       |
|                                                                       |
| \@router.patch(\'/users/{user_id}/suspend\')                          |
|                                                                       |
| \@audit(\'SUSPEND_USER\', \'user\')                                   |
|                                                                       |
| async def suspend_user(user_id: str, request: Request): \...          |
+-----------------------------------------------------------------------+

**7. System Health Dashboard**

**7.1 KPI Cards (Top of Dashboard)**

  ------------------ ---------------------------- -----------------------
  **KPI Card**       **Metric**                   **Alert Condition**

  Active Users Today Count of distinct users with No alert
                     at least one job run today   

  Jobs Run Today     Total automation executions  No alert
                     today                        

  Error Rate (24h)   Percentage of executions     \> 10% → amber; \> 25%
                     with error_count \> 0        → red

  LLM Parse Success  Fraction of LLM calls that   \< 90% → amber; \< 75%
                     returned valid JSON (24h)    → red

  Sandbox Pass Rate  Fraction of sandbox tests    \< 85% → amber; \< 70%
                     that passed (24h)            → red

  Active Scheduled   Total APScheduler active     \> 450 → amber
  Jobs               jobs right now               (capacity warning)
  ------------------ ---------------------------- -----------------------

**7.2 Charts**

-   **Executions over time:** line chart of jobs run per hour over the
    last 7 days. Shows usage patterns and spot spikes.

-   **Error rate trend:** area chart of error rate % over the last 24
    hours. Helps identify when a breakage started.

-   **LLM latency distribution:** bar chart of LLM response times
    bucketed: \< 1s, 1--2s, 2--3s, 3--5s, \> 5s.

-   **Template usage breakdown:** pie chart of how many automations use
    each template type.

-   **New user signups:** line chart of daily new registrations over the
    last 30 days.

**7.3 Scheduler Status Table**

A live table showing the next 20 scheduled job executions: job ID,
template, owner email, next run time, last run status. Refreshes every
30 seconds via polling.

**7.4 Alert Configuration**

  ------------------------ ------------------ ----------------------------
  **Alert**                **Default          **Notification Method**
                           Threshold**        

  Error rate exceeds       \> 10% in 1h       Email to all admin users
  threshold                                   

  LLM parse success drops  \< 90% in 1h       Email to all admin users

  Sandbox timeout spike    \> 5 timeouts in   Email to all admin users
                           1h                 

  Active jobs approaching  \> 450 active jobs In-app admin banner
  limit                                       

  User reports 3+ failed   Consecutive        Email to admin + flag user
  executions               failures           in dashboard
  ------------------------ ------------------ ----------------------------

**8. User Management --- UI Specification**

**8.1 Users List Page**

-   **Columns:** Avatar, Email, Role badge, Status (Active / Suspended),
    Automations count, Last active date, Actions

-   **Search:** Full-text search across email addresses. Results update
    on type with 300ms debounce.

-   **Filters:** Status (All / Active / Suspended), Role (All / User /
    Admin), Registration date range.

-   **Sorting:** Sort by: email, last active, automation count,
    registration date.

-   **Pagination:** 25 users per page. Page number and total shown.

**8.2 User Detail Page**

Clicking any user opens a full-page detail view containing:

-   **Profile section:** email, role, registration date, last login,
    is_active status

-   **Statistics section:** total automations, total executions, total
    messages sent, total errors

-   **Automations tab:** list of all this user\'s automations with
    template, status, last run

-   **Execution logs tab:** chronological log of all runs, with
    sent/skipped/error breakdown

-   **Actions sidebar:** Suspend, Unsuspend, Force Password Reset,
    Promote to Admin, Delete Account --- each with confirmation modal

**8.3 Suspension Flow**

1.  Admin clicks Suspend on user card or user detail page.

2.  Modal appears: \"Please enter a reason for suspension (optional).\"
    with text field and Confirm button.

3.  On confirm: PATCH /admin/users/{id}/suspend is called with optional
    reason in body.

4.  Backend sets is_active=false, pauses all APScheduler jobs for user,
    writes audit entry.

5.  User card shows Suspended badge. If user is currently logged in,
    their next request returns 403.

6.  Admin sees toast: \"User suspended. 3 active automations have been
    paused.\"

**9. Template Registry --- Admin UI**

**9.1 Purpose**

The template registry is what makes AutoFlow extensible without code
deployments. Admins can add new automation types directly through the
admin panel. The LLM\'s system prompt is assembled at runtime from
whatever templates are active in the registry, so a new template becomes
available to all users the moment it is activated.

**9.2 Template List Page**

  ---------------- ------------------------------------------------------
  **Column**       **Description**

  Name             Machine identifier e.g. birthday_reminder

  Display Name     What users see e.g. Birthday Greeting

  Version          Integer, auto-incremented on each edit

  Status           Active / Inactive toggle

  Usage Count      Number of live automations using this template

  Script Path      Relative path to the Python template file on the
                   server

  Last Updated     Timestamp of last metadata edit

  Actions          Edit, Disable, Delete (blocked if usage_count \> 0)
  ---------------- ------------------------------------------------------

**9.3 Add New Template Form**

  ---------------- ---------------- --------------------------------------
  **Field**        **Type**         **Validation**

  Name             Text input       Lowercase, underscores only, unique,
                                    max 50 chars

  Display Name     Text input       Max 80 chars

  Description      Textarea         Max 300 chars. Shown to users in
                                    template picker.

  Prompt Hint      Textarea         The sentence injected into the LLM
                                    system prompt describing this
                                    template. Max 500 chars.

  Required Params  JSON editor      Valid JSON Schema object. Validated
                                    against Pydantic before save.

  Script Path      Text input       Must match an existing .py file in
                                    templates/ directory. Validated on
                                    save.
  ---------------- ---------------- --------------------------------------

**9.4 Dynamic Prompt Injection**

When the LLM system prompt is assembled, the backend queries the
templates table for all active templates and injects each one\'s
prompt_hint into the system prompt at runtime. This means adding a
template requires zero backend code changes.

+-----------------------------------------------------------------------+
| \# llm/prompts.py                                                     |
|                                                                       |
| from db.templates import get_active_templates                         |
|                                                                       |
| def build_system_prompt() -\> str:                                    |
|                                                                       |
| templates = get_active_templates() \# queries DB at runtime           |
|                                                                       |
| template_block = \'\\n\'.join(\[                                      |
|                                                                       |
| f\'- {t.name}: {t.prompt_hint}\'                                      |
|                                                                       |
| for t in templates                                                    |
|                                                                       |
| \])                                                                   |
|                                                                       |
| return f\"\"\"You are an automation intent extractor for AutoFlow.    |
|                                                                       |
| Read the user sentence and output ONLY a raw JSON object.             |
|                                                                       |
| Available templates:                                                  |
|                                                                       |
| {template_block}                                                      |
|                                                                       |
| Output raw JSON only. No explanation. No markdown.\"\"\"              |
+-----------------------------------------------------------------------+

**10. Admin Security Model**

**10.1 Role Enforcement**

-   The admin role is stored in the JWT payload as role: admin

-   A FastAPI dependency check_admin() is applied to every /admin/\*
    route

-   Any token without role: admin returns 403 Forbidden immediately ---
    the route function is never reached

-   Admin role is only assignable via /admin/users/{id}/promote by a
    Super Admin --- regular users cannot self-promote

**10.2 Admin Role Check Dependency**

+-----------------------------------------------------------------------+
| \# auth/dependencies.py                                               |
|                                                                       |
| from fastapi import Depends, HTTPException, status                    |
|                                                                       |
| from auth.jwt_utils import decode_token                               |
|                                                                       |
| def get_admin_user(token: str = Depends(oauth2_scheme)):              |
|                                                                       |
| payload = decode_token(token)                                         |
|                                                                       |
| if payload.get(\'role\') != \'admin\':                                |
|                                                                       |
| raise HTTPException(                                                  |
|                                                                       |
| status_code=status.HTTP_403_FORBIDDEN,                                |
|                                                                       |
| detail=\'Admin access required\'                                      |
|                                                                       |
| )                                                                     |
|                                                                       |
| return payload                                                        |
|                                                                       |
| \# Applied to every admin route:                                      |
|                                                                       |
| \@router.get(\'/admin/users\')                                        |
|                                                                       |
| async def list_users(admin=Depends(get_admin_user)): \...             |
+-----------------------------------------------------------------------+

**10.3 Admin-Specific Security Rules**

  ------------------------- ---------------------------------------------
  **Rule**                  **Implementation**

  Audit on every write      Middleware wraps all mutation endpoints;
                            audit written before response returns

  Hard delete requires      DELETE endpoints require { confirm: true } in
  confirm                   request body; extra safeguard against
                            accidents

  Super admin actions gated promote, bulk email, and encryption key view
                            endpoints check for a superadmin sub-role

  Admin impersonation is    Any impersonation session uses a scoped token
  read-only                 with no write permissions

  Admin session shorter     Admin JWT expires in 8 hours (vs 24h for
                            regular users)

  IP logging on all actions client.host captured on every request and
                            stored in audit_log

  Rate limiting on admin    5 failed login attempts locks admin account
  login                     for 30 minutes
  ------------------------- ---------------------------------------------

**11. Admin Frontend Specification**

**11.1 Pages and Navigation**

  ------------------ ------------------------ ---------------------------------
  **Page**           **Route**                **Description**

  Admin Login        /admin/login             Separate login page with
                                              admin-specific branding

  Overview Dashboard /admin/dashboard         KPI cards + charts + scheduler
                                              status

  Users List         /admin/users             Searchable, filterable user table

  User Detail        /admin/users/:id         Full user profile + tabs for
                                              automations and logs

  All Automations    /admin/automations       Cross-user automation list with
                                              filters

  Automation Detail  /admin/automations/:id   Full automation + execution
                                              history

  All Logs           /admin/logs              Cross-user execution log with
                                              search and export

  Template Registry  /admin/templates         Template list with
                                              enable/disable + add new

  Audit Log          /admin/audit             Full admin action history with
                                              export

  Rate Limits        /admin/rate-limits       Per-user usage and override
                                              controls

  Broadcast          /admin/broadcast         Banner creator and bulk email
                                              sender

  System Health      /admin/health            Detailed metrics, alert config,
                                              scheduler state
  ------------------ ------------------------ ---------------------------------

**11.2 Component Architecture**

-   **AdminLayout:** Sidebar navigation + top bar with logged-in admin
    name + logout. Wraps all admin pages.

-   **StatCard:** Reusable KPI card. Props: label, value, trend,
    alertLevel (none\|amber\|red).

-   **UserTable:** Sortable, filterable table with inline action
    buttons.

-   **UserDetailTabs:** Tab component: Profile \| Automations \| Logs \|
    Actions.

-   **ConfirmModal:** Generic confirm dialog. Used for suspend, delete,
    promote. Props: title, message, onConfirm, destructive.

-   **AuditLogTable:** Read-only table with timestamp, admin, action,
    resource. Export to CSV button.

-   **TemplateEditor:** Form for add/edit template. Includes JSON schema
    editor with syntax validation.

-   **HealthChart:** Recharts line/bar chart component. Props: data,
    metric, timeRange.

-   **AlertConfigForm:** Per-metric threshold sliders with save. Calls
    PATCH /admin/health/alerts.

-   **BroadcastForm:** Textarea + type selector + expiry picker for
    banner. Preview pane.

**11.3 State Management**

-   **React Query for all server state:** user lists, automation lists,
    logs, metrics. Auto-refetch every 30s for health dashboard.

-   **useState for UI state:** modal open/close, selected filters, form
    inputs.

-   **No Redux:** admin panel state is shallow enough that React Query +
    local state is sufficient.

**11.4 UX Guidelines**

-   **Destructive actions:** always red button + confirmation modal with
    the resource name typed for extra safety (for account deletion)

-   **Status badges:** color-coded: green = Active, red =
    Suspended/Error, amber = Warning, gray = Paused

-   **Empty states:** illustrated empty state for each table when no
    data matches filters

-   **Loading states:** skeleton rows in tables while data loads;
    spinner on KPI cards

-   **Toast notifications:** success/error toasts for every mutation,
    auto-dismiss after 4 seconds

-   **Export buttons:** CSV export available on Users, Logs, Audit Log,
    Rate Limits tables

**12. Edge Cases and Failure Scenarios**

  ------------------------------- ---------------------------------------
  **Scenario**                    **Expected Behaviour**

  Admin suspends a user who has   Current execution completes; all future
  jobs running right now          scheduled runs are skipped. APScheduler
                                  jobs moved to paused state.

  Admin deletes a template that   DELETE blocked with 409 Conflict.
  has active automations          Message: \"3 active automations use
                                  this template. Disable or migrate them
                                  first.\"

  Admin deletes their own account Blocked with 403. Admin cannot
                                  self-delete. Another super admin must
                                  do it.

  Two admins simultaneously       Both calls succeed (idempotent). Audit
  suspend the same user           log records both actions. No duplicate
                                  side effects.

  Admin exports 500,000 log rows  Streaming CSV response with chunked
  to CSV                          transfer encoding. Does not load all
                                  rows into memory at once.

  Admin adds a template with a    POST /admin/templates validates
  script_path that does not exist script_path exists on filesystem.
                                  Returns 422 if file not found.

  Admin broadcast email fails for Bulk email uses per-user try/catch.
  some users                      Partial failure logged. Admin sees:
                                  \'342 sent, 8 failed\' with failed
                                  email list.

  Metric snapshot job fails       Health dashboard shows last known
                                  values with a staleness warning banner.
                                  No data loss.

  Admin JWT expires during a long Next API call returns 401. Frontend
  session                         redirects to /admin/login. All unsaved
                                  form state lost.
  ------------------------------- ---------------------------------------

**13. Admin Functional Requirements**

  -------- ------------------- --------------------------------------------
  **ID**   **Requirement**     **Acceptance Criteria**

  ADM-01   Admin login         Admin can log in with email + password. JWT
                               with role=admin is returned. Non-admin
                               credentials denied.

  ADM-02   User list           Returns all users paginated. Search by
                               email, filter by status/role, sort by any
                               column.

  ADM-03   Suspend user        Sets user inactive. All their APScheduler
                               jobs pause. If user has active session, next
                               API call returns 403.

  ADM-04   Delete user         Hard deletes user + cascades automations,
                               logs, credentials. Requires { confirm: true
                               }. Irreversible.

  ADM-05   View automation     Admin can see the full JSON parameters of
           params              any automation, including which template it
                               uses.

  ADM-06   Emergency pause     Any automation can be paused by admin
           automation          regardless of who owns it. Job removed from
                               active scheduler.

  ADM-07   Audit every         Every write action by an admin is recorded
           mutation            in admin_audit_log before the response is
                               returned.

  ADM-08   Template add        Admin can add a template with name,
                               prompt_hint, schema, script_path. Template
                               becomes available to LLM immediately.

  ADM-09   Template disable    Disabling a template does not break existing
                               automations using it. It only prevents new
                               automations from selecting it.

  ADM-10   Health dashboard    Shows real-time KPIs. LLM and sandbox
                               metrics refresh automatically without page
                               reload.

  ADM-11   Audit export        Audit log can be exported as CSV with
                               applied filters. Export must complete within
                               10 seconds for up to 100,000 rows.

  ADM-12   Broadcast banner    Banner set by admin appears on the home
                               dashboard for all active users within 60
                               seconds.
  -------- ------------------- --------------------------------------------

**14. Admin Non-Functional Requirements**

  -------------- ------------------------ ---------------------------------
  **Category**   **Requirement**          **Target**

  Performance    Admin API response time  \< 500ms for list/detail; \< 2s
                                          for exports

  Performance    Health dashboard refresh Metrics update within 5 seconds
                                          of real events

  Reliability    Audit log write must not If audit write fails, the
                 fail                     mutation is rolled back --- no
                                          mutation without an audit record

  Security       Admin routes always 403  No admin endpoint accessible with
                 for non-admins           user-level JWT under any
                                          circumstances

  Security       Admin audit cannot be    No UPDATE or DELETE on
                 modified                 admin_audit_log. Table-level
                                          trigger enforces this.

  Scalability    User list with 10,000    Must paginate and respond in \< 1
                 users                    second using DB indexes on email,
                                          created_at

  Scalability    Log export at 100K rows  Streaming CSV; no OOM; \< 10s to
                                          complete

  Usability      Destructive actions      All irreversible actions require
                 gated                    a confirmation modal. Delete user
                                          requires typing email.
  -------------- ------------------------ ---------------------------------

**15. Future Scope --- Admin Panel**

**15.1 Short-term (v1.1)**

-   Two-factor authentication for admin login --- TOTP via Google
    Authenticator

-   Admin activity notifications --- email alert when another admin
    suspends a user or deletes data

-   Saved filter sets --- admins can save frequently-used filter
    combinations and reload them

-   Dark mode for admin UI

**15.2 Medium-term (v2)**

-   Role-based admin permissions --- Operations Admin cannot access
    broadcast or role promotion

-   SAML/SSO login for admin panel --- integrate with corporate identity
    providers

-   Webhook delivery log --- track outbound webhooks if platform gains
    webhook support

-   Tenant management --- if platform evolves to multi-tenancy, admin
    can manage organisations

-   Revenue dashboard --- subscription status, MRR, churned users (if
    billing is added)

**15.3 Long-term (v3)**

-   AI-assisted anomaly detection --- flag unusual job patterns
    automatically

-   Admin mobile app --- for monitoring health and responding to alerts
    on the go

-   Compliance export module --- GDPR/DPDP data export for user data
    requests

-   Automated abuse detection --- flag accounts exceeding usage patterns
    automatically

**16. Admin Panel Deployment**

**16.1 Backend Admin Routes**

Admin API routes are part of the same FastAPI application. No separate
server needed. They are simply protected by the check_admin()
dependency. This keeps the deployment simple --- one Railway service
handles both user and admin API traffic.

**16.2 Frontend Deployment Options**

-   **Option A --- Same React App (Recommended for v1):** Admin pages
    live under /admin/\* route in the same Vercel deployment. A React
    route guard checks for admin role in the decoded JWT and redirects
    non-admins to home.

-   **Option B --- Separate Admin App:** A separate React app deployed
    to admin.autoflow.app. More isolation but doubles the deployment
    complexity. Recommended for v2 when admin features are large enough
    to warrant it.

**16.3 Admin User Seeding**

+-----------------------------------------------------------------------+
| \# scripts/create_admin.py                                            |
|                                                                       |
| \# Run once on first deployment to create the initial super admin     |
|                                                                       |
| import sqlite3, bcrypt, uuid                                          |
|                                                                       |
| from datetime import datetime                                         |
|                                                                       |
| ADMIN_EMAIL = \'admin@autoflow.app\'                                  |
|                                                                       |
| ADMIN_PASSWORD = \'change-this-immediately\'                          |
|                                                                       |
| hashed = bcrypt.hashpw(ADMIN_PASSWORD.encode(),                       |
| bcrypt.gensalt(rounds=12))                                            |
|                                                                       |
| conn = sqlite3.connect(\'autoflow.db\')                               |
|                                                                       |
| conn.execute(                                                         |
|                                                                       |
| \'INSERT INTO users (id, email, hashed_password, role, is_active,     |
| created_at)\'                                                         |
|                                                                       |
| \' VALUES (?, ?, ?, ?, ?, ?)\',                                       |
|                                                                       |
| (str(uuid.uuid4()), ADMIN_EMAIL, hashed.decode(), \'admin\', True,    |
| datetime.utcnow().isoformat())                                        |
|                                                                       |
| )                                                                     |
|                                                                       |
| conn.commit()                                                         |
|                                                                       |
| print(f\'Admin created: {ADMIN_EMAIL}\')                              |
|                                                                       |
| print(\'Change the password immediately after first login.\')         |
+-----------------------------------------------------------------------+
