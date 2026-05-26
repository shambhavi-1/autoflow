# AutoFlow — Frontend PRD
### Natural Language Automation Platform · Frontend Specification
**Version:** 1.0 · **Project Type:** Final Year Engineering Project 2025–2026
**Stack:** React 18 · Tailwind CSS · Framer Motion · React Query · React Flow

---

## Table of Contents

1. [Design Philosophy](#1-design-philosophy)
2. [Design System](#2-design-system)
3. [Application Shell & Routing](#3-application-shell--routing)
4. [Page 1 — Auth (Login / Register)](#4-page-1--auth-login--register)
5. [Page 2 — Onboarding Flow](#5-page-2--onboarding-flow)
6. [Page 3 — Home (Create Automation)](#6-page-3--home-create-automation)
7. [Page 4 — Dashboard](#7-page-4--dashboard)
8. [Page 5 — Workflow Visualiser (n8n-style)](#8-page-5--workflow-visualiser-n8n-style)
9. [Page 6 — Proof Panel / Execution Logs](#9-page-6--proof-panel--execution-logs)
10. [Page 7 — Settings & Credentials](#10-page-7--settings--credentials)
11. [Page 8 — Admin Panel](#11-page-8--admin-panel)
12. [Animations & Micro-interactions Spec](#12-animations--micro-interactions-spec)
13. [Component Library](#13-component-library)
14. [State Management Architecture](#14-state-management-architecture)
15. [SSE / Real-time Architecture](#15-sse--real-time-architecture)
16. [Responsive Design Breakpoints](#16-responsive-design-breakpoints)
17. [Accessibility Requirements](#17-accessibility-requirements)
18. [Performance Targets](#18-performance-targets)

---

## 1. Design Philosophy

### Vision
AutoFlow's UI must feel like a **premium productivity tool** — the intersection of Notion's calm clarity and Linear's precision engineering. Light, airy, intentional. Every element has a reason to exist.

### Aesthetic Direction: "Structured Light"
- **Theme:** Light mode with warm off-white backgrounds. Soft shadows. Zero harshness.
- **Palette:** Cream base (`#FAFAF8`) + Sage green accent (`#2D6A4F`) + Warm amber highlight (`#F4A228`) + Slate text (`#1A1A2E`)
- **Typography:** `Instrument Serif` for headings (editorial warmth) + `DM Sans` for body (clean, modern legibility)
- **Motion:** Physics-based spring animations. Nothing bounces aggressively. Everything feels weighted and real.
- **Memorable element:** The n8n-style Workflow Visualiser — a living canvas that shows the user's automation as connected, glowing nodes.

### Core UX Principles
| Principle | Implementation |
|---|---|
| Progressive disclosure | Show complexity only when needed |
| Zero empty states | Every blank state has a helpful prompt or animation |
| Immediate feedback | Every action triggers a visual response within 100ms |
| Spatial memory | Each page has a unique layout so users know where they are |
| Trust through transparency | The Workflow Visualiser makes automation logic visible |

---

## 2. Design System

### 2.1 Color Tokens

```css
:root {
  /* Backgrounds */
  --bg-base:        #FAFAF8;   /* Page background */
  --bg-surface:     #FFFFFF;   /* Cards, panels */
  --bg-elevated:    #F4F4F0;   /* Hover states, inputs */
  --bg-overlay:     #EDEDE8;   /* Modals, drawers */

  /* Brand */
  --brand-primary:  #2D6A4F;   /* Sage green — CTAs, active states */
  --brand-light:    #52B788;   /* Lighter sage — hover on primary */
  --brand-accent:   #F4A228;   /* Amber — highlights, badges, warnings */
  --brand-soft:     #D8F3DC;   /* Pale green — success backgrounds */

  /* Text */
  --text-primary:   #1A1A2E;   /* Headings */
  --text-secondary: #4A4A5E;   /* Body copy */
  --text-muted:     #9292A8;   /* Captions, placeholders */
  --text-inverse:   #FFFFFF;   /* On dark backgrounds */

  /* Semantic */
  --success:        #2D6A4F;
  --warning:        #F4A228;
  --error:          #E05C5C;
  --info:           #4A90D9;

  /* Borders */
  --border-subtle:  #E8E8E2;
  --border-default: #D0D0C8;
  --border-strong:  #A0A09A;

  /* Shadows */
  --shadow-sm:  0 1px 3px rgba(26,26,46,0.06), 0 1px 2px rgba(26,26,46,0.04);
  --shadow-md:  0 4px 16px rgba(26,26,46,0.08), 0 2px 6px rgba(26,26,46,0.04);
  --shadow-lg:  0 12px 40px rgba(26,26,46,0.12), 0 4px 16px rgba(26,26,46,0.06);
  --shadow-xl:  0 24px 64px rgba(26,26,46,0.16);
}
```

### 2.2 Typography Scale

```css
/* Import */
@import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=DM+Sans:wght@300;400;500;600;700&family=DM+Mono:wght@400;500&display=swap');

/* Scale */
--font-display:  'Instrument Serif', Georgia, serif;
--font-body:     'DM Sans', sans-serif;
--font-mono:     'DM Mono', 'Courier New', monospace;

/* Sizes */
--text-xs:    0.75rem;   /* 12px — captions */
--text-sm:    0.875rem;  /* 14px — secondary labels */
--text-base:  1rem;      /* 16px — body */
--text-lg:    1.125rem;  /* 18px — card titles */
--text-xl:    1.25rem;   /* 20px — section headers */
--text-2xl:   1.5rem;    /* 24px — page titles */
--text-3xl:   1.875rem;  /* 30px — hero text */
--text-4xl:   2.25rem;   /* 36px — display */
--text-5xl:   3rem;      /* 48px — hero display */
```

### 2.3 Spacing & Radius

```css
--radius-sm:  6px;
--radius-md:  10px;
--radius-lg:  16px;
--radius-xl:  24px;
--radius-2xl: 32px;
--radius-full: 9999px;

/* 4px base grid */
--space-1: 4px;  --space-2: 8px;  --space-3: 12px;
--space-4: 16px; --space-5: 20px; --space-6: 24px;
--space-8: 32px; --space-10: 40px; --space-12: 48px;
--space-16: 64px; --space-20: 80px; --space-24: 96px;
```

### 2.4 Animation Tokens

```css
--spring-snappy:  cubic-bezier(0.34, 1.56, 0.64, 1);
--spring-smooth:  cubic-bezier(0.22, 1, 0.36, 1);
--ease-out:       cubic-bezier(0, 0, 0.2, 1);
--duration-fast:  120ms;
--duration-base:  200ms;
--duration-slow:  350ms;
--duration-enter: 500ms;
```

---

## 3. Application Shell & Routing

### 3.1 Route Map

```
/                     → Redirect: if authed → /dashboard, else → /login
/login                → Auth page (login tab)
/register             → Auth page (register tab)
/onboarding           → Onboarding wizard (new users only, one-time)
/home                 → Create Automation page
/dashboard            → Automation dashboard grid
/automation/:id       → Workflow Visualiser (n8n canvas)
/automation/:id/logs  → Proof Panel / Execution logs
/settings             → User settings & credentials
/admin                → Admin panel (role-gated)
```

### 3.2 Persistent Layout Shell (authenticated pages)

```
┌─────────────────────────────────────────────────────────┐
│  SIDEBAR (240px, fixed left)                            │
│  ┌──────────┐  AutoFlow logo + wordmark                 │
│  │ Nav items│  /home, /dashboard, /settings             │
│  │          │  User avatar + name (bottom)              │
│  └──────────┘                                           │
├─────────────────────────────────────────────────────────┤
│  TOPBAR (56px, sticky)                                  │
│  Breadcrumb + page title         Search   Notifications │
├─────────────────────────────────────────────────────────┤
│  MAIN CONTENT AREA (fluid width, scrollable)            │
│  Page-specific content renders here                     │
└─────────────────────────────────────────────────────────┘
```

### 3.3 Sidebar Component Spec

**Width:** 240px collapsed → 56px icon-only (toggle)
**Behaviour:** Animate width with `transition: width 250ms var(--spring-smooth)`

| Item | Icon | Route | Active indicator |
|---|---|---|---|
| Create | `Sparkles` | /home | Left border + bg tint |
| Automations | `Zap` | /dashboard | Left border + bg tint |
| Settings | `Settings` | /settings | Left border + bg tint |
| Admin | `Shield` | /admin | Role-gated, only visible to admin |

**Bottom section:** User avatar (32px circle), name, email, logout button

---

## 4. Page 1 — Auth (Login / Register)

### 4.1 Layout

Split-screen. 50/50.
- **Left panel:** Brand side — animated illustration, tagline, testimonial quote
- **Right panel:** Form side — clean white card, centered form

### 4.2 Left Panel — Brand Side

```
Background: warm gradient mesh (cream → pale sage)
Central element: Animated SVG showing the 4-step workflow
  (Fetch → Check → Act → Log nodes, each glowing in sequence)
  Animation: nodes pulse in a loop, connectors draw themselves

Below illustration:
  Headline (Instrument Serif, 32px):
    "Business runs itself.
     You run the business."

Subtext (DM Sans, 16px, muted):
    "AutoFlow turns one sentence into a
     working automation — no code required."

Testimonial card (appears after 1.5s, slides up):
    "Saved me 6 hours every week. I just typed what I wanted."
    — Ravi K., Textile wholesaler, Mumbai
```

### 4.3 Right Panel — Form

**Tab switcher:** Login | Register (pill toggle, animated sliding indicator)

**Login Form:**

| Field | Type | Validation | Notes |
|---|---|---|---|
| Email | email input | required, valid email | Auto-focus on mount |
| Password | password input | required, min 8 chars | Show/hide toggle |
| Remember me | checkbox | — | Stores refresh token |
| Submit | button | — | "Sign in to AutoFlow" |
| Forgot password | link | — | → /reset-password (v2) |

**Register Form:**

| Field | Type | Validation | Notes |
|---|---|---|---|
| Full name | text | required, min 2 chars | — |
| Email | email | required, valid, unique | — |
| Password | password | required, min 8 chars | Strength indicator bar |
| Confirm password | password | must match | — |
| Submit | button | — | "Create free account" |

**Form states:**
- Default → idle with subtle border
- Focus → border turns brand green, label floats up
- Error → red border, error message slides in below field
- Loading → button shows spinner, fields disabled
- Success (register) → green checkmark animation, redirects after 800ms

### 4.4 Animations

- Page mount: right panel slides in from right (`translateX(20px)` → `0`, 400ms)
- Tab switch: form content fades + slides between login/register
- Error shake: input shakes horizontally on failed auth (`@keyframes shake`)
- Success: button morphs to checkmark (width collapses, icon scales in)

---

## 5. Page 2 — Onboarding Flow

**Trigger:** Shown once, immediately after first registration.
**Purpose:** Guide the user to create their first automation successfully.
**Design:** Full-screen modal wizard overlay, 4 steps with progress indicator.

### 5.1 Step Structure

```
Step 1: "Welcome to AutoFlow"       [Intro + what it does]
Step 2: "Connect your data"         [How CSV upload works]
Step 3: "Your first automation"     [Demo sentence + example]
Step 4: "You're ready"              [Go to Home CTA]
```

### 5.2 Step 1 — Welcome

- Animated illustration: the Fetch→Check→Act→Log flow (from the image reference)
- Each node animates in staggered: node 1 appears → connector draws → node 2 appears, etc.
- Text: headline in Instrument Serif + 2 line description
- Button: "Show me how it works →"

### 5.3 Step 2 — Connect Your Data

- Show a mock CSV preview in a styled table (3 rows, columns: name, phone, amount, due_date)
- Animated highlight sweeps across rows as text explains: "AutoFlow reads your data, row by row"
- Accepted formats callout: `.csv`, Google Sheets URL, `.xlsx` (v2)

### 5.4 Step 3 — First Automation

- Large input box pre-filled with typing animation:
  `"Send a WhatsApp reminder to customers overdue by more than 7 days, every Monday at 9am"`
- As the text types, a live JSON preview appears on the right (simulated, not real LLM call):
  ```json
  {
    "template": "overdue_reminder",
    "overdue_days": 7,
    "schedule": "mon 09:00"
  }
  ```
- Text: "We understood exactly what you meant."

### 5.5 Step 4 — Ready

- Confetti burst animation (canvas-based, brief)
- "Your workspace is ready. Create your first automation." CTA → navigates to /home
- Skip link available on all steps

---

## 6. Page 3 — Home (Create Automation)

This is the **core creation page** — the most important surface in the product.

### 6.1 Layout

```
┌─────────────────────────────────────────────────────────┐
│ Page header: "New Automation"  (Instrument Serif, 28px) │
│ Subtext: "Describe what you want in plain English"      │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  STEP 1 ── "Describe your automation"                   │
│  ┌──────────────────────────────────────────────────┐   │
│  │  Large textarea, 4 lines tall                    │   │
│  │  Placeholder: rotating suggestions (animated)   │   │
│  └──────────────────────────────────────────────────┘   │
│  Character count  ·  Template hint badge (if detected) │
│                                                          │
│  STEP 2 ── "Upload your data source"                    │
│  ┌───────────────────────┐  ┌────────────────────────┐  │
│  │  CSV Upload Drop Zone  │  │  OR paste Google Sheet │  │
│  │  (dashed border, icon) │  │  URL                   │  │
│  └───────────────────────┘  └────────────────────────┘  │
│  Uploaded file preview (columns shown as chips)         │
│                                                          │
│  STEP 3 ── "Add credentials" (collapsible accordion)    │
│  ┌──────────────────────────────────────────────────┐   │
│  │  Twilio: SID, Token  │  SMTP: Host, User, Pass   │   │
│  └──────────────────────────────────────────────────┘   │
│  "Your credentials are encrypted with AES-256" badge    │
│                                                          │
│  ┌────────────────────────────────────┐                 │
│  │  ✦ Create Automation              │  (CTA button)   │
│  └────────────────────────────────────┘                 │
│                                                          │
│  [Creation progress — animated stepper, hidden until    │
│   button clicked]                                       │
└─────────────────────────────────────────────────────────┘
```

### 6.2 NL Input Textarea

**Behaviour:**
- Auto-grows up to 8 lines
- Placeholder cycles through 3 example sentences (fade-in/out, 3s interval):
  1. *"Send a WhatsApp reminder to customers overdue by more than 7 days, every Monday at 9am..."*
  2. *"Email me a PDF sales report every Friday at 6pm..."*
  3. *"Alert me when any product drops below 10 units in stock..."*
- On user input: placeholder disappears, character count appears (bottom right, muted)
- **Live template detection:** After 500ms idle (debounced), call `/api/automations/hint` with the sentence. If a template is matched, a floating badge animates in above the textarea:
  ```
  ╭─────────────────────────────╮
  │ ✦ Detected: Overdue Reminder │
  ╰─────────────────────────────╯
  ```

### 6.3 CSV Upload Drop Zone

**States:**
- **Idle:** Dashed border `--border-default`, `Upload` icon, text "Drop your CSV here or click to browse"
- **Drag over:** Border colour → `--brand-primary`, background → `--brand-soft`, scale 1.02
- **Uploaded:** Solid border, file icon, filename, file size, ✕ remove button
- **Parsing:** Spinner → shows column name chips (`name`, `phone`, `amount`, `due_date`)
- **Error:** Red border, "Missing required columns: phone, due_date" message

**Column chips:** Each detected column shows as a pill. Columns matching required fields glow green. Missing required columns glow red.

### 6.4 Creation Progress (post-submit)

When user clicks "Create Automation", a 4-step animated progress bar appears:

```
Step 1: Analysing your request...       [LLM extraction]     ✓
Step 2: Validating parameters...        [Pydantic schema]    ✓
Step 3: Running sandbox test...         [Subprocess]         ⟳ (spinning)
Step 4: Scheduling automation...        [APScheduler]        ·
```

Each step:
- Pending: muted dot `·`
- Active: animated spinner + label in brand green
- Complete: checkmark with a soft scale-in animation
- Failed: red ✕ with error message that expands below

**On full success:** The progress bar morphs into a success card:
```
╭──────────────────────────────────────────────────────╮
│  ✦ Automation Created!                               │
│  "Overdue Reminder" · Runs every Monday at 9:00 AM  │
│  [View on Dashboard →]   [See how it works →]        │
╰──────────────────────────────────────────────────────╯
```

"See how it works →" navigates to `/automation/:id` (the Workflow Visualiser).

---

## 7. Page 4 — Dashboard

### 7.1 Layout

```
┌──────────────────────────────────────────────────────────────┐
│  "Your Automations"  [+ New Automation]                      │
│  3 active · 1 paused · 0 errors                             │
├────────────────┬─────────────────────────────────────────────┤
│  FILTER BAR    │  All  |  Active  |  Paused  |  Error       │
│  SORT          │  Created · Last run · Next run · Name       │
├────────────────┴─────────────────────────────────────────────┤
│                                                              │
│  ┌──────────────────┐  ┌──────────────────┐                 │
│  │  AUTOMATION CARD │  │  AUTOMATION CARD │  ...            │
│  └──────────────────┘  └──────────────────┘                 │
│                                                              │
│  Empty state (if no automations): illustrated prompt        │
└──────────────────────────────────────────────────────────────┘
```

### 7.2 Automation Card Anatomy

```
╭──────────────────────────────────────────────────────╮
│  ● ACTIVE           [template badge: Overdue Reminder]│
│                                                       │
│  Overdue Reminder                  (Instrument Serif) │
│  Send WhatsApp to overdue customers every Mon 9am     │
│                                                       │
│  ─────────────────────────────────────────────────── │
│  Last run:   Mon Apr 14 · 9:00 AM · ✓ 12 sent        │
│  Next run:   Mon Apr 21 · 9:00 AM                    │
│                                                       │
│  [▶ Run Now]  [⏸ Pause]  [⠿ View Workflow]  [···]   │
╰──────────────────────────────────────────────────────╯
```

**Status badge colours:**
- Active: green pill with pulsing dot
- Paused: amber pill
- Error: red pill (last run failed)
- Running: animated gradient pill (live execution)

**Card hover:** Subtle lift — `translateY(-2px)` + shadow deepens

**"View Workflow" button:** Navigates to `/automation/:id` — the Workflow Visualiser

### 7.3 Stats Header

3 metric tiles in a row above the card grid:
- Total automations
- Messages sent (last 30 days)
- Errors (last 7 days)

Each tile has a sparkline chart (7-day mini trend) rendered with a lightweight SVG polyline.

### 7.4 Empty State

When user has zero automations:
```
[Animated SVG: a gentle loop of the Fetch→Check→Act→Log nodes, 
 fading in and out softly]

"You have no automations yet."
"Create your first one — it takes 30 seconds."

[✦ Create Automation →]
```

---

## 8. Page 5 — Workflow Visualiser (n8n-style)

This is the **showcase page** — visually inspired by n8n and React Flow. It shows the user their automation as a living, interactive node canvas.

### 8.1 Purpose

When a user creates an automation and clicks "See how it works →", they land on a full-screen canvas that renders their specific automation as connected, labelled nodes — exactly like the 4-step diagram in the design reference.

### 8.2 Layout

```
┌──────────────────────────────────────────────────────────────┐
│  TOPBAR: "Overdue Reminder"  ·  ● Active  [▶ Run Now] [⚙]  │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│  CANVAS (full remaining height, pannable, zoomable)         │
│                                                              │
│    [Fetch Node] ──→ [Check Node] ──→ [Act Node] ──→ [Log]  │
│                                                              │
│  MINIMAP (bottom right, 160×100px)                          │
│  ZOOM CONTROLS (bottom right, above minimap)                │
├──────────────────────────────────────────────────────────────┤
│  DETAIL PANEL (right slide-over, opens on node click, 320px)│
└──────────────────────────────────────────────────────────────┘
```

### 8.3 Node Definitions

Each automation maps to exactly these 4 node types:

#### Node 1 — Fetch (Data Source)
```
╭──────────────────────────╮
│  📂  Fetch               │   ← Node type label
│  ─────────────────────── │
│  Read data from          │   ← Description
│  CSV · Google Sheet · DB │
│  ─────────────────────── │
│  customers.csv ✓         │   ← Populated from user's actual data
│  47 rows detected        │
╰──────────────────────────╯
Colour: Steel blue  (#4A90D9)
```

#### Node 2 — Check (Condition)
```
╭──────────────────────────╮
│  🔍  Check               │
│  ─────────────────────── │
│  Apply condition         │
│  ─────────────────────── │
│  overdue > 7 days        │   ← Populated from LLM-extracted params
│  12 of 47 match          │   ← From latest execution log
╰──────────────────────────╯
Colour: Violet  (#7C5CBF)
```

#### Node 3 — Act (Action)
```
╭──────────────────────────╮
│  ⚡  Act                 │
│  ─────────────────────── │
│  Send WhatsApp           │   ← Populated from template type
│  ─────────────────────── │
│  via Twilio              │
│  12 messages sent ✓      │
╰──────────────────────────╯
Colour: Sage green  (#2D6A4F)
```

#### Node 4 — Log (Record)
```
╭──────────────────────────╮
│  📋  Log                 │
│  ─────────────────────── │
│  Record what happened    │
│  ─────────────────────── │
│  Last: Mon Apr 14 9:00AM │
│  Duration: 3.2s          │
╰──────────────────────────╯
Colour: Warm grey  (#7A7A6E)
```

### 8.4 Connectors

- Smooth bezier curves (React Flow `smoothstep` edge type)
- Animated **flowing dashes** on connectors when automation is running (CSS `stroke-dashoffset` animation)
- Static connectors at rest
- On hover: connector glows and shows a tooltip "Data flows here"

### 8.5 Node Interactions

**Click a node → right panel opens with:**
- Node title + description
- All parameters extracted by LLM (shown as key-value list)
- Last execution stats for this step
- "Edit parameter" link (for future v2 in-canvas editing)

**Node states:**
| State | Visual |
|---|---|
| Idle | Normal appearance, subtle drop shadow |
| Active (running) | Pulsing glow animation on border |
| Success (last run) | Green checkmark badge, top-right |
| Error (last run) | Red warning badge with error count |
| Paused | Opacity 60%, grey overlay |

### 8.6 Schedule Banner

Below the canvas, a fixed banner shows:

```
╭──────────────────────────────────────────────────────────────╮
│  🕘  This automation runs every Monday at 9:00 AM            │
│      Next run in: 5 days, 14 hours, 32 minutes  (countdown) │
╰──────────────────────────────────────────────────────────────╯
```

Countdown updates every second with a live timer.

### 8.7 Run Now from Canvas

Clicking **[▶ Run Now]** in the topbar:
1. All 4 nodes enter "active" pulse state simultaneously
2. The flow animates from left to right: Fetch node activates → connector animates → Check activates → connector → Act → Log
3. A live log sidebar slides in from the bottom (SSE stream)
4. Each node updates its stats in real time as execution progresses
5. On completion: success flash on all nodes, stats update

### 8.8 Libraries

- **React Flow** (`reactflow`) — canvas, nodes, edges, minimap, controls
- **Framer Motion** — node entry animations, panel slide-in
- Custom node components for each of the 4 types

---

## 9. Page 6 — Proof Panel / Execution Logs

### 9.1 Access

- Click any automation card on Dashboard → "Logs" tab
- Or directly from the Workflow Visualiser's "View Logs" link

### 9.2 Layout

```
┌──────────────────────────────────────────────────────────────┐
│  "Execution Logs" — Overdue Reminder                         │
│  Tab: [Live] [History]                                       │
├────────────────────────────────┬─────────────────────────────┤
│  EXECUTION HISTORY             │  LIVE LOG STREAM            │
│  (list of past runs)           │  (SSE feed, right side)     │
│                                │                             │
│  Apr 14 · 9:00 AM · ✓ 12 sent │  > Scanning rows...        │
│  Apr 7  · 9:00 AM · ✓ 9 sent  │  > Row 3: OVERDUE (14d)    │
│  Apr 0  · 9:00 AM · ✗ Error   │  > Sending WhatsApp...     │
│                                │  > Sent to +91 9876... ✓  │
│  [Click run → loads its log]   │  > 12 sent. 3.2s.          │
└────────────────────────────────┴─────────────────────────────╯
```

### 9.3 Live Log Stream (SSE)

**Visual design:**
- Dark terminal-style panel on the right (`#1C1C2A` background, `DM Mono` font)
- Lines stream in from top, new lines push down (auto-scroll)
- Colour-coded lines:
  - Info lines: `#9292A8`
  - Success lines: `#52B788`
  - Error lines: `#E05C5C`
  - Timing lines: `#F4A228`
- Blinking cursor at the end of the last line during active streaming

**Summary row** (at end of execution):
```
╔══════════════════════════════════════════════════╗
║  ✓ Completed in 3.2s                            ║
║  Scanned: 47  │  Matched: 12  │  Sent: 12  │  Errors: 0  ║
╚══════════════════════════════════════════════════╝
```

### 9.4 History List

Each past execution shows as a row:
- Date & time of run
- Status badge (Success / Error)
- Sent count, skipped count, error count
- Duration
- Click to expand → loads full log text for that run

---

## 10. Page 7 — Settings & Credentials

### 10.1 Layout: Tabbed settings page

Tabs: Profile · Credentials · Notifications · Danger Zone

### 10.2 Profile Tab

- Full name field
- Email (read-only, with "Change email →" link)
- Password change form (current → new → confirm)
- Save button

### 10.3 Credentials Tab

This is where users securely store Twilio and SMTP credentials.

```
╭──────────────────────────────────────────────────────╮
│  🔒  Twilio                                          │
│  Account SID: [tw_••••••••••••1234]  [Edit] [Delete] │
│  Auth Token:  [••••••••••••••••••••]  [Edit] [Delete] │
╰──────────────────────────────────────────────────────╯

╭──────────────────────────────────────────────────────╮
│  📧  SMTP                                            │
│  Host:     [smtp.gmail.com]        [Edit] [Delete]   │
│  Username: [user@gmail.com]        [Edit] [Delete]   │
│  Password: [••••••••••••••••]      [Edit] [Delete]   │
╰──────────────────────────────────────────────────────╯

[+ Add Credential Set]

Security note:
"All credentials are encrypted at rest using AES-256-GCM.
 They are never logged or transmitted in plain text."
```

Editing a credential opens an inline form (no modal — inline expansion with animation).

### 10.4 Danger Zone Tab

- Delete account button (requires password confirmation dialog)
- All automations stop, all data deleted

---

## 11. Page 8 — Admin Panel

**Access:** Only visible in sidebar for `role=admin` users.

### 11.1 Layout: Tabbed admin view

Tabs: Users · Automations · Execution Logs · System Health

### 11.2 Users Tab

Table columns: User ID · Email · Role · Automations count · Last login · Status · Actions

Actions: Suspend / Unsuspend (toggles `is_active`)

Suspended users shown with greyed-out row + "Suspended" badge.

### 11.3 Automations Tab

Table: All automations across all users — same columns as dashboard but with a "User" column added.

Can pause any automation globally.

### 11.4 Execution Logs Tab

Filterable table: date range, user, template type, status.

### 11.5 System Health Tab

Live metrics tiles:
- LLM parse success rate (last 1h) — gauge chart
- Sandbox pass rate — gauge chart
- Active scheduled jobs — number with capacity bar (500 max)
- API p95 response time — sparkline

---

## 12. Animations & Micro-interactions Spec

### 12.1 Page Transitions

All route changes: fade + subtle upward slide
```css
.page-enter { opacity: 0; transform: translateY(8px); }
.page-enter-active { 
  opacity: 1; transform: translateY(0); 
  transition: all 300ms var(--spring-smooth); 
}
```

### 12.2 Node Canvas — Entry Animation

On first load of the Workflow Visualiser, nodes animate in staggered:
- Node 1 appears (scale 0.8→1, fade in, 300ms)
- Connector 1 draws itself (SVG `stroke-dashoffset` 0→100%, 400ms)
- Node 2 appears (300ms delay after connector)
- Repeat for nodes 3 and 4

### 12.3 Button Interactions

- **Hover:** `translateY(-1px)` + shadow increase, 150ms
- **Active/Press:** `translateY(0)` + shadow decrease (pressed feel), 80ms
- **Loading:** Width stays fixed, content crossfades to spinner
- **Success:** Morphs to checkmark — icon replaces text, subtle green pulse

### 12.4 Card Interactions

- **Hover:** `translateY(-3px)` + `box-shadow` deepens, 200ms
- **Click (Run Now):** Brief scale 0.98 → 1 (tactile press)
- **Status badge pulse:** Active automations have a CSS pulse on their green dot (2s infinite)

### 12.5 Skeleton Loaders

All list and card views use skeleton screens (not spinners):
- Skeleton cards match the exact dimensions of real cards
- Animated shimmer sweep (gradient `background-position` animation)
- Visible for minimum 300ms to prevent flash

### 12.6 Toast Notifications

Position: top-right, stacked
- Slide in from right, pause 3s, slide out
- Types: success (green left border), error (red), warning (amber), info (blue)

---

## 13. Component Library

All components are in `src/components/`. No external component library — pure Tailwind + custom CSS.

| Component | File | Description |
|---|---|---|
| `Button` | `Button.jsx` | variant: primary, secondary, ghost, danger. size: sm, md, lg |
| `Input` | `Input.jsx` | Floating label, error state, password toggle |
| `Card` | `Card.jsx` | Surface card with padding variants |
| `AutomationCard` | `AutomationCard.jsx` | Full dashboard card with all states |
| `Badge` | `Badge.jsx` | Status/label pills with colour variants |
| `ProgressStepper` | `ProgressStepper.jsx` | Animated creation steps |
| `LogStream` | `LogStream.jsx` | SSE terminal UI |
| `DropZone` | `DropZone.jsx` | CSV file upload area |
| `CredentialForm` | `CredentialForm.jsx` | Encrypted credential input |
| `WorkflowNode` | `WorkflowNode.jsx` | React Flow custom node |
| `WorkflowEdge` | `WorkflowEdge.jsx` | Animated connector edge |
| `DetailPanel` | `DetailPanel.jsx` | Right slide-over for node details |
| `ScheduleBanner` | `ScheduleBanner.jsx` | Countdown + schedule info |
| `Skeleton` | `Skeleton.jsx` | Shimmer loading placeholder |
| `Toast` | `Toast.jsx` + `useToast.js` | Notification system |
| `Modal` | `Modal.jsx` | Focus-trap dialog |
| `Tabs` | `Tabs.jsx` | Accessible tab switcher |
| `Tooltip` | `Tooltip.jsx` | Hover info tooltip |
| `Avatar` | `Avatar.jsx` | User initials / image |

---

## 14. State Management Architecture

### 14.1 Server State — React Query

```javascript
// Automations
useQuery(['automations'], fetchAutomations)
useMutation(createAutomation, { onSuccess: invalidate(['automations']) })
useMutation(modifyAutomation)
useMutation(pauseAutomation)
useMutation(resumeAutomation)
useMutation(deleteAutomation)
useMutation(runNow)

// Logs
useQuery(['logs', jobId], () => fetchLogs(jobId))

// Admin
useQuery(['admin', 'users'], fetchAllUsers)
useQuery(['admin', 'automations'], fetchAllAutomations)
```

### 14.2 Client State — useState / Context

```javascript
// Auth context (global)
AuthContext: { user, token, login(), logout(), isAdmin }

// Creation form (local to Home page)
formState: { sentence, file, credentials, step, progress }

// Canvas state (local to Workflow Visualiser)
canvasState: { selectedNode, isPanelOpen, isRunning, logLines }
```

### 14.3 Persistent State

- JWT stored in `localStorage` key `af_token`
- Sidebar collapse state stored in `localStorage` key `af_sidebar`
- Onboarding completion stored in `localStorage` key `af_onboarded`

---

## 15. SSE / Real-time Architecture

### 15.1 `useSSE` Hook

```javascript
function useSSE(jobId, enabled = true) {
  const [lines, setLines] = useState([]);
  const [status, setStatus] = useState('idle'); // idle | connecting | streaming | done | error
  const esRef = useRef(null);

  useEffect(() => {
    if (!enabled || !jobId) return;
    setStatus('connecting');
    const token = localStorage.getItem('af_token');
    const es = new EventSource(`/api/stream/${jobId}?token=${token}`);
    esRef.current = es;

    es.onopen = () => setStatus('streaming');
    es.onmessage = (e) => {
      if (e.data === '[DONE]') { setStatus('done'); es.close(); return; }
      setLines(prev => [...prev, JSON.parse(e.data)]);
    };
    es.onerror = () => { setStatus('error'); es.close(); };

    return () => es.close();
  }, [jobId, enabled]);

  return { lines, status };
}
```

### 15.2 Log Line Format (from backend)

```json
{
  "type": "info|success|error|timing",
  "ts": "2026-04-14T09:00:03.211Z",
  "msg": "Sent WhatsApp to +91 9876543210"
}
```

---

## 16. Responsive Design Breakpoints

| Breakpoint | Width | Layout change |
|---|---|---|
| Mobile | < 640px | Sidebar hidden, hamburger menu; single column cards; canvas disabled → list view |
| Tablet | 640–1024px | Sidebar icon-only (56px); 2-column cards |
| Desktop | > 1024px | Full sidebar (240px); 3-column cards; full canvas |

**Workflow Visualiser on mobile:** Replaced with a simplified vertical list of the 4 steps (no canvas pan/zoom).

---

## 17. Accessibility Requirements

| Requirement | Implementation |
|---|---|
| Keyboard navigation | All interactive elements focusable; Tab order logical |
| Focus rings | Visible `outline: 2px solid var(--brand-primary)` on all focusable elements |
| ARIA labels | All icon-only buttons have `aria-label` |
| Color contrast | All text meets WCAG AA (4.5:1 minimum) |
| Screen reader | Semantic HTML: `<nav>`, `<main>`, `<section>`, `<article>` |
| Motion sensitivity | All animations respect `prefers-reduced-motion` |
| Form errors | Announced via `aria-live="polite"` regions |

---

## 18. Performance Targets

| Metric | Target |
|---|---|
| First Contentful Paint | < 1.2s |
| Time to Interactive | < 2.5s |
| Lighthouse score | > 90 (Performance, Accessibility) |
| Bundle size (initial) | < 200KB gzipped |
| React Flow canvas | 60fps pan/zoom on 10 nodes |
| SSE first line render | < 500ms from execution trigger |

**Optimisations:**
- Route-based code splitting (`React.lazy` on all page components)
- React Flow loaded only on Workflow Visualiser route
- CSV parsed client-side for column preview (no upload until submit)
- React Query stale time: 30s for automations list, 0 for logs

---

*AutoFlow Frontend PRD · v1.0 · Final Year Engineering Project 2025–2026*
