# AutoFlow — Frontend PRD
> **Version:** 1.0 | **Stack:** React 18 · Tailwind CSS · Framer Motion · React Query · Axios
> **Theme:** Light, modern, animated, responsive — NOT dark
> **Status:** Final Year Engineering Project — Implementation Ready

---

## Table of Contents

1. [Design Philosophy](#1-design-philosophy)
2. [Design System](#2-design-system)
3. [Tech Stack](#3-tech-stack)
4. [Project Folder Structure](#4-project-folder-structure)
5. [Pages Overview](#5-pages-overview)
6. [Page 1 — Landing / Login](#6-page-1--landing--login)
7. [Page 2 — Home / Chat](#7-page-2--home--chat)
8. [Page 3 — Dashboard](#8-page-3--dashboard)
9. [Page 4 — Proof Panel](#9-page-4--proof-panel)
10. [Component Architecture](#10-component-architecture)
11. [State Management](#11-state-management)
12. [API Integration](#12-api-integration)
13. [OAuth Integration](#13-oauth-integration)
14. [SSE Live Log Handling](#14-sse-live-log-handling)
15. [Animation Guidelines](#15-animation-guidelines)
16. [Responsive Design](#16-responsive-design)
17. [Error Handling UX](#17-error-handling-ux)
18. [Loading States](#18-loading-states)
19. [Deployment](#19-deployment)

---

## 1. Design Philosophy

### The aesthetic direction

**Clean professional light theme** — think Notion meets Linear. White backgrounds, carefully chosen slate/blue accents, generous spacing, sharp typography. Every interaction has a micro-animation. Nothing feels static.

**Not corporate, not playful — confident.** AutoFlow is a tool that makes business owners feel capable. The UI should reflect that: clear, direct, no clutter.

### The one thing users remember

The chat interface coming alive — watching the conversation happen, then seeing a live log stream in real time as their automation runs for the first time. That's the moment. Design everything to lead toward and celebrate that moment.

### Design principles

- **Clarity over decoration** — every element has a purpose
- **Motion as feedback** — animations tell the user something happened
- **Progressive disclosure** — don't show everything at once
- **Confidence** — large text, clear CTAs, decisive color choices
- **Mobile-first** — built for phones, enhanced for desktop

---

## 2. Design System

### 2.1 Color Palette

```css
:root {
  /* Primary — blue family */
  --color-primary-50:  #EFF6FF;
  --color-primary-100: #DBEAFE;
  --color-primary-200: #BFDBFE;
  --color-primary-500: #3B82F6;
  --color-primary-600: #2563EB;
  --color-primary-700: #1D4ED8;

  /* Neutral — slate family */
  --color-slate-50:  #F8FAFC;
  --color-slate-100: #F1F5F9;
  --color-slate-200: #E2E8F0;
  --color-slate-400: #94A3B8;
  --color-slate-600: #475569;
  --color-slate-700: #334155;
  --color-slate-900: #0F172A;

  /* Semantic */
  --color-success:  #10B981;  /* emerald-500 */
  --color-warning:  #F59E0B;  /* amber-500 */
  --color-error:    #EF4444;  /* red-500 */
  --color-info:     #3B82F6;  /* blue-500 */

  /* Surfaces */
  --color-background: #FFFFFF;
  --color-surface:    #F8FAFC;
  --color-border:     #E2E8F0;

  /* Chat bubbles */
  --color-user-bubble:      #2563EB;
  --color-assistant-bubble: #F1F5F9;
  --color-user-text:        #FFFFFF;
  --color-assistant-text:   #0F172A;
}
```

### 2.2 Typography

```css
/* Import in index.css */
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap');

:root {
  --font-sans: 'Plus Jakarta Sans', sans-serif;
  --font-mono: 'JetBrains Mono', monospace;
}

/* Type scale */
--text-xs:   0.75rem;   /* 12px */
--text-sm:   0.875rem;  /* 14px */
--text-base: 1rem;      /* 16px */
--text-lg:   1.125rem;  /* 18px */
--text-xl:   1.25rem;   /* 20px */
--text-2xl:  1.5rem;    /* 24px */
--text-3xl:  1.875rem;  /* 30px */
--text-4xl:  2.25rem;   /* 36px */
--text-5xl:  3rem;      /* 48px */
```

### 2.3 Spacing

```
Base unit: 4px
Scale: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 128
```

### 2.4 Shadows

```css
--shadow-sm:  0 1px 2px 0 rgb(0 0 0 / 0.05);
--shadow-md:  0 4px 6px -1px rgb(0 0 0 / 0.07), 0 2px 4px -2px rgb(0 0 0 / 0.07);
--shadow-lg:  0 10px 15px -3px rgb(0 0 0 / 0.08), 0 4px 6px -4px rgb(0 0 0 / 0.08);
--shadow-xl:  0 20px 25px -5px rgb(0 0 0 / 0.08), 0 8px 10px -6px rgb(0 0 0 / 0.08);
--shadow-card: 0 0 0 1px #E2E8F0, 0 4px 16px rgb(0 0 0 / 0.06);
```

### 2.5 Border Radius

```css
--radius-sm:  4px;
--radius-md:  8px;
--radius-lg:  12px;
--radius-xl:  16px;
--radius-2xl: 20px;
--radius-full: 9999px;
```

### 2.6 Animation Tokens

```css
--duration-fast:   150ms;
--duration-normal: 250ms;
--duration-slow:   400ms;
--duration-slower: 600ms;
--ease-smooth: cubic-bezier(0.4, 0, 0.2, 1);
--ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1);
--ease-out:    cubic-bezier(0, 0, 0.2, 1);
```

---

## 3. Tech Stack

| Technology | Version | Purpose |
|---|---|---|
| React | 18.3+ | UI framework |
| React Router | 6.x | Client-side routing |
| Tailwind CSS | 3.4+ | Utility-first styling |
| Framer Motion | 11.x | Animations and transitions |
| React Query (TanStack Query) | 5.x | Server state management |
| Axios | 1.6+ | HTTP client with JWT interceptor |
| React Hook Form | 7.x | Form handling and validation |
| Zod | 3.x | Schema validation for forms |
| Lucide React | Latest | Icon library |
| date-fns | 3.x | Date formatting |
| Sonner | 1.x | Toast notifications |

### Install command

```bash
npm create vite@latest autoflow-frontend -- --template react
cd autoflow-frontend
npm install tailwindcss @tailwindcss/vite framer-motion \
  @tanstack/react-query axios react-router-dom \
  react-hook-form @hookform/resolvers zod \
  lucide-react date-fns sonner
```

---

## 4. Project Folder Structure

```
autoflow-frontend/
├── index.html
├── tailwind.config.js
├── vite.config.js
│
├── public/
│   └── autoflow-logo.svg
│
└── src/
    ├── main.jsx                        # React entry point
    ├── App.jsx                         # Router setup
    ├── index.css                       # Global styles + CSS variables
    │
    ├── pages/
    │   ├── LandingPage.jsx             # Landing + Login + OAuth
    │   ├── ChatPage.jsx                # Main chat interface + file upload
    │   ├── DashboardPage.jsx           # Automation cards grid
    │   └── ProofPanelPage.jsx          # Live log viewer
    │
    ├── components/
    │   ├── layout/
    │   │   ├── AppShell.jsx            # Sidebar + header wrapper
    │   │   ├── Sidebar.jsx             # Navigation sidebar
    │   │   └── TopBar.jsx              # Page header with user menu
    │   │
    │   ├── auth/
    │   │   ├── LoginForm.jsx           # Email + password login
    │   │   ├── RegisterForm.jsx        # Registration form
    │   │   ├── OAuthButtons.jsx        # Google + GitHub buttons
    │   │   └── ProtectedRoute.jsx      # Route guard
    │   │
    │   ├── chat/
    │   │   ├── ChatWindow.jsx          # Full chat interface
    │   │   ├── MessageBubble.jsx       # Single message (user or assistant)
    │   │   ├── TypingIndicator.jsx     # Animated dots while waiting
    │   │   ├── ChatInput.jsx           # Input + send button
    │   │   ├── FileUploadZone.jsx      # CSV drag-and-drop upload
    │   │   ├── DryRunPreview.jsx       # Preview card before deploy
    │   │   └── AutomationConfirm.jsx   # Confirmation step
    │   │
    │   ├── dashboard/
    │   │   ├── AutomationCard.jsx      # Single automation card
    │   │   ├── AutomationGrid.jsx      # Grid of cards
    │   │   ├── StatusBadge.jsx         # Active/Paused/Error badge
    │   │   └── EmptyDashboard.jsx      # Empty state illustration
    │   │
    │   ├── proof/
    │   │   ├── LogStream.jsx           # SSE log line display
    │   │   ├── LogLine.jsx             # Single animated log line
    │   │   ├── ExecutionSummary.jsx    # Stats after run completes
    │   │   └── HistoryList.jsx         # Past execution records
    │   │
    │   └── ui/
    │       ├── Button.jsx
    │       ├── Input.jsx
    │       ├── Card.jsx
    │       ├── Badge.jsx
    │       ├── Modal.jsx
    │       ├── Spinner.jsx
    │       ├── SkeletonCard.jsx
    │       └── Tooltip.jsx
    │
    ├── hooks/
    │   ├── useAuth.js                  # Auth state + JWT management
    │   ├── useChat.js                  # Conversation state management
    │   ├── useAutomations.js           # React Query for automations
    │   ├── useSSE.js                   # SSE connection hook
    │   └── useFileUpload.js            # File upload with progress
    │
    ├── api/
    │   ├── client.js                   # Axios instance + interceptors
    │   ├── auth.js                     # Auth API calls
    │   ├── chat.js                     # Chat API calls
    │   ├── automations.js              # Automation API calls
    │   ├── files.js                    # File upload API calls
    │   └── logs.js                     # Log API calls
    │
    ├── store/
    │   └── authStore.js                # Zustand store for auth state
    │
    └── utils/
        ├── formatters.js               # Date, number formatters
        └── constants.js                # API base URL, etc.
```

---

## 5. Pages Overview

| Page | Route | Description |
|---|---|---|
| Landing / Login | `/` | Animated landing + login + OAuth |
| Chat | `/chat` | Main conversational interface |
| Dashboard | `/dashboard` | All automations in card grid |
| Proof Panel | `/automations/:id` | Live log viewer for one automation |

All pages except landing require JWT authentication. Protected by `<ProtectedRoute>`.

---

## 6. Page 1 — Landing / Login

### 6.1 Layout

Split screen on desktop:
- **Left half (60%):** Animated hero — product description, feature highlights, live typing animation showing example conversations
- **Right half (40%):** Auth card — Login / Register tabs + OAuth buttons

Full screen on mobile: Auth card on top, minimal hero below.

### 6.2 Hero animations

```jsx
// Animated conversation preview that auto-plays on landing page
// Shows a fake conversation typing itself out to demonstrate the product

const DEMO_CONVERSATION = [
  { role: "user", text: "I want to remind overdue customers" },
  { role: "bot",  text: "How many days overdue before sending a reminder?" },
  { role: "user", text: "More than 7 days" },
  { role: "bot",  text: "Via WhatsApp or Email?" },
  { role: "user", text: "WhatsApp, every Monday at 9am" },
  { role: "bot",  text: "✓ Automation created! 12 customers will be reminded." },
];
```

Each message types itself character by character using a typewriter effect. Loops after completion. This is the first thing every user sees — it demonstrates the entire product in 15 seconds without a single word of explanation.

### 6.3 Auth card specification

```
┌─────────────────────────────────┐
│         Welcome to AutoFlow     │
│   Automate your business with   │
│         plain English           │
├─────────────────────────────────┤
│  [Login]    [Sign Up]           │  ← Tab switcher
├─────────────────────────────────┤
│                                 │
│  [G] Continue with Google       │
│  [⌥] Continue with GitHub      │
│                                 │
│  ─────────── or ───────────     │
│                                 │
│  Email                          │
│  [________________________]     │
│                                 │
│  Password                       │
│  [________________________] 👁  │
│                                 │
│  [    Sign In / Create Account  ]│
│                                 │
│  Forgot password?               │
└─────────────────────────────────┘
```

### 6.4 Login form component

```jsx
// components/auth/LoginForm.jsx
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { useAuth } from "../../hooks/useAuth";

const schema = z.object({
  email: z.string().email("Please enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters")
});

export function LoginForm() {
  const { login, isLoading, error } = useAuth();
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema)
  });

  return (
    <motion.form
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
      onSubmit={handleSubmit(login)}
      className="space-y-4"
    >
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">
          Email
        </label>
        <input
          {...register("email")}
          type="email"
          placeholder="you@business.com"
          className={`w-full px-4 py-3 rounded-xl border text-sm
            transition-all duration-200 outline-none
            focus:ring-2 focus:ring-blue-500 focus:border-blue-500
            ${errors.email
              ? "border-red-400 bg-red-50"
              : "border-slate-200 bg-white hover:border-slate-300"
            }`}
        />
        {errors.email && (
          <motion.p
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            className="mt-1.5 text-xs text-red-500"
          >
            {errors.email.message}
          </motion.p>
        )}
      </div>

      {/* Password field — same pattern */}

      {error && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-600 text-sm"
        >
          {error}
        </motion.div>
      )}

      <button
        type="submit"
        disabled={isLoading}
        className="w-full py-3 px-6 bg-blue-600 hover:bg-blue-700
          active:scale-[0.98] text-white font-semibold rounded-xl
          transition-all duration-150 disabled:opacity-60
          disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {isLoading ? <Spinner size="sm" /> : null}
        {isLoading ? "Signing in..." : "Sign In"}
      </button>
    </motion.form>
  );
}
```

---

## 7. Page 2 — Home / Chat

### 7.1 Layout

```
┌─────────────┬──────────────────────────────────┐
│   Sidebar   │  TopBar: "New Automation"         │
│             ├──────────────────────────────────┤
│  • Chat     │                                  │
│  • Dashboard│      FILE UPLOAD ZONE            │
│  • Settings │   Drag CSV here or click         │
│             │   [customers.csv ✓ 47 rows]       │
│  ─────────  │  ──────────────────────────────  │
│             │                                  │
│  User menu  │  CHAT MESSAGES                   │
│             │                                  │
│             │  [AutoFlow] Hi! Describe what     │
│             │  you want to automate...          │
│             │                                  │
│             │       [User] I want to remind     │
│             │       overdue customers           │
│             │                                  │
│             │  [AutoFlow] How many days...      │
│             │                                  │
│             │  ● ● ●  (typing indicator)        │
│             │  ────────────────────────────     │
│             │  [Type your message...    ] [→]   │
└─────────────┴──────────────────────────────────┘
```

### 7.2 File Upload Zone

The file upload zone sits above the chat. It's a drag-and-drop area that accepts CSV files.

```jsx
// components/chat/FileUploadZone.jsx
import { useCallback, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, FileText, X, CheckCircle } from "lucide-react";
import { useFileUpload } from "../../hooks/useFileUpload";

export function FileUploadZone() {
  const [isDragging, setIsDragging] = useState(false);
  const { upload, file, isUploading, uploadedFile, removeFile } = useFileUpload();

  const onDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped?.name.endsWith(".csv")) {
      upload(dropped);
    }
  }, [upload]);

  return (
    <AnimatePresence mode="wait">
      {uploadedFile ? (
        // File uploaded state
        <motion.div
          key="uploaded"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="flex items-center gap-3 p-4 rounded-2xl
            bg-emerald-50 border border-emerald-200"
        >
          <CheckCircle className="text-emerald-500 shrink-0" size={20} />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-emerald-800 truncate">
              {uploadedFile.filename}
            </p>
            <p className="text-xs text-emerald-600">
              {uploadedFile.rows} rows · Columns: {uploadedFile.columns.join(", ")}
            </p>
          </div>
          <button
            onClick={removeFile}
            className="p-1.5 rounded-lg hover:bg-emerald-100 transition-colors"
          >
            <X size={16} className="text-emerald-600" />
          </button>
        </motion.div>
      ) : (
        // Upload zone
        <motion.div
          key="dropzone"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={onDrop}
          onClick={() => document.getElementById("file-input").click()}
          className={`
            flex flex-col items-center justify-center gap-2
            p-6 rounded-2xl border-2 border-dashed cursor-pointer
            transition-all duration-200
            ${isDragging
              ? "border-blue-400 bg-blue-50 scale-[1.02]"
              : "border-slate-200 hover:border-blue-300 hover:bg-slate-50"
            }
          `}
        >
          <motion.div
            animate={isDragging ? { scale: 1.1, rotate: 5 } : { scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 400, damping: 20 }}
          >
            <Upload className="text-slate-400" size={24} />
          </motion.div>
          <p className="text-sm text-slate-500">
            Drop your CSV file here or{" "}
            <span className="text-blue-600 font-medium">browse</span>
          </p>
          <p className="text-xs text-slate-400">
            customers.csv, inventory.csv, sales.csv
          </p>
          <input
            id="file-input"
            type="file"
            accept=".csv"
            className="hidden"
            onChange={(e) => upload(e.target.files[0])}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
```

### 7.3 Message Bubble component

```jsx
// components/chat/MessageBubble.jsx
import { motion } from "framer-motion";
import { Bot, User } from "lucide-react";

export function MessageBubble({ message, index }) {
  const isUser = message.role === "user";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        duration: 0.3,
        delay: index * 0.05,
        ease: [0.4, 0, 0.2, 1]
      }}
      className={`flex items-end gap-2.5 ${isUser ? "flex-row-reverse" : "flex-row"}`}
    >
      {/* Avatar */}
      <div className={`
        shrink-0 w-8 h-8 rounded-full flex items-center justify-center
        ${isUser
          ? "bg-blue-600"
          : "bg-gradient-to-br from-blue-500 to-indigo-600"
        }
      `}>
        {isUser
          ? <User size={16} className="text-white" />
          : <Bot size={16} className="text-white" />
        }
      </div>

      {/* Bubble */}
      <div className={`
        max-w-[75%] px-4 py-3 rounded-2xl text-sm leading-relaxed
        ${isUser
          ? "bg-blue-600 text-white rounded-br-sm"
          : "bg-slate-100 text-slate-800 rounded-bl-sm"
        }
      `}>
        {message.content}
      </div>
    </motion.div>
  );
}
```

### 7.4 Dry Run Preview Card

After the LLM outputs READY and the dry run completes, this card appears in the chat:

```jsx
// components/chat/DryRunPreview.jsx
import { motion } from "framer-motion";
import { Eye, CheckCircle, Users, MessageSquare, Zap } from "lucide-react";

export function DryRunPreview({ preview, onConfirm, onCancel }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.4, ease: [0.34, 1.56, 0.64, 1] }}
      className="rounded-2xl border border-slate-200 bg-white shadow-lg overflow-hidden"
    >
      {/* Header */}
      <div className="px-5 py-4 bg-gradient-to-r from-blue-50 to-indigo-50
        border-b border-slate-100 flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-blue-100 flex items-center justify-center">
          <Eye size={18} className="text-blue-600" />
        </div>
        <div>
          <p className="font-semibold text-slate-800 text-sm">Preview Ready</p>
          <p className="text-xs text-slate-500">Based on your actual data</p>
        </div>
      </div>

      {/* Stats */}
      <div className="p-5 space-y-4">
        <div className="grid grid-cols-3 gap-3">
          <StatChip icon={Users} label="Scanned" value={preview.total_rows} color="slate" />
          <StatChip icon={MessageSquare} label="Would message" value={preview.affected_rows} color="blue" />
          <StatChip icon={CheckCircle} label="Skipped" value={preview.skipped_rows} color="emerald" />
        </div>

        {/* Sample messages */}
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
            Sample messages
          </p>
          <div className="space-y-2">
            {preview.sample_actions.slice(0, 3).map((action, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.08 }}
                className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50"
              >
                <span className="text-xs font-mono text-slate-400 shrink-0 mt-0.5">
                  {action.to}
                </span>
                <span className="text-xs text-slate-600">{action.message}</span>
              </motion.div>
            ))}
          </div>
          {preview.affected_rows > 3 && (
            <p className="text-xs text-slate-400 mt-2 pl-1">
              +{preview.affected_rows - 3} more
            </p>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="px-5 pb-5 flex gap-3">
        <button
          onClick={onConfirm}
          className="flex-1 flex items-center justify-center gap-2
            py-3 px-5 rounded-xl bg-blue-600 hover:bg-blue-700
            text-white text-sm font-semibold
            transition-all duration-150 active:scale-[0.98]"
        >
          <Zap size={16} />
          Deploy Automation
        </button>
        <button
          onClick={onCancel}
          className="py-3 px-5 rounded-xl border border-slate-200
            hover:bg-slate-50 text-slate-600 text-sm font-medium
            transition-all duration-150"
        >
          Cancel
        </button>
      </div>
    </motion.div>
  );
}

function StatChip({ icon: Icon, label, value, color }) {
  const colors = {
    slate:   "bg-slate-100 text-slate-600",
    blue:    "bg-blue-100 text-blue-700",
    emerald: "bg-emerald-100 text-emerald-700"
  };
  return (
    <div className={`rounded-xl p-3 ${colors[color]}`}>
      <Icon size={16} className="mb-1 opacity-70" />
      <p className="text-xl font-bold">{value}</p>
      <p className="text-xs opacity-70">{label}</p>
    </div>
  );
}
```

---

## 8. Page 3 — Dashboard

### 8.1 Layout

```
┌─────────────┬──────────────────────────────────────────────┐
│   Sidebar   │  My Automations                  [+ New]     │
│             ├──────────────────────────────────────────────┤
│             │                                              │
│             │  ┌──────────────┐  ┌──────────────┐         │
│             │  │ Payment      │  │ Stock Alert   │         │
│             │  │ Reminder     │  │               │         │
│             │  │              │  │ • Active      │         │
│             │  │ • Active     │  │ Daily 8am     │         │
│             │  │ Mon 9am      │  │ Last: 3h ago  │         │
│             │  │ Last: 2h ago │  │               │         │
│             │  │ 12 sent ✓   │  │ 3 alerts sent │         │
│             │  │              │  │               │         │
│             │  │ [View] [▶]  │  │ [View] [▶]   │         │
│             │  └──────────────┘  └──────────────┘         │
│             │                                              │
└─────────────┴──────────────────────────────────────────────┘
```

### 8.2 Automation Card component

```jsx
// components/dashboard/AutomationCard.jsx
import { motion } from "framer-motion";
import { Play, Pause, Eye, Calendar, Clock, CheckCircle, AlertCircle } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { StatusBadge } from "./StatusBadge";
import { useNavigate } from "react-router-dom";

export function AutomationCard({ automation, index, onRunNow, onPause, onResume }) {
  const navigate = useNavigate();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.4,
        delay: index * 0.07,
        ease: [0.4, 0, 0.2, 1]
      }}
      whileHover={{ y: -2, boxShadow: "0 12px 32px rgba(0,0,0,0.10)" }}
      className="bg-white rounded-2xl border border-slate-100 p-5
        cursor-pointer transition-shadow duration-200"
      onClick={() => navigate(`/automations/${automation.id}`)}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-slate-800 text-sm truncate">
            {automation.name}
          </h3>
          <p className="text-xs text-slate-400 mt-0.5 capitalize">
            {automation.recipe?.steps?.find(s => s.block.startsWith("send_"))?.block
              .replace("send_", "Via ")
              .replace("_", " ") || "Automation"}
          </p>
        </div>
        <StatusBadge status={automation.status} />
      </div>

      {/* Schedule info */}
      <div className="space-y-2 mb-4">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Calendar size={12} />
          <span>{formatSchedule(automation.cron_expression)}</span>
        </div>
        {automation.last_run && (
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Clock size={12} />
            <span>Last run {formatDistanceToNow(new Date(automation.last_run))} ago</span>
            {automation.last_run_status === "success"
              ? <CheckCircle size={12} className="text-emerald-500" />
              : <AlertCircle size={12} className="text-red-400" />
            }
          </div>
        )}
      </div>

      {/* Last run stats */}
      {automation.last_execution && (
        <div className="flex gap-3 mb-4 p-3 rounded-xl bg-slate-50">
          <Stat label="Sent" value={automation.last_execution.affected_rows} color="blue" />
          <Stat label="Skipped" value={automation.last_execution.skipped_rows} color="slate" />
          <Stat label="Errors" value={automation.last_execution.error_count} color="red" />
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
        <button
          onClick={() => navigate(`/automations/${automation.id}`)}
          className="flex-1 flex items-center justify-center gap-1.5
            py-2 px-3 rounded-xl border border-slate-200
            hover:bg-slate-50 text-slate-600 text-xs font-medium
            transition-colors duration-150"
        >
          <Eye size={14} />
          View Logs
        </button>
        <button
          onClick={() => automation.status === "active" ? onPause(automation.id) : onResume(automation.id)}
          className="p-2 rounded-xl border border-slate-200
            hover:bg-slate-50 text-slate-600
            transition-colors duration-150"
        >
          {automation.status === "active"
            ? <Pause size={14} />
            : <Play size={14} />
          }
        </button>
        <button
          onClick={() => onRunNow(automation.id)}
          className="flex items-center gap-1.5 py-2 px-3
            rounded-xl bg-blue-600 hover:bg-blue-700
            text-white text-xs font-medium
            transition-colors duration-150"
        >
          <Play size={14} />
          Run
        </button>
      </div>
    </motion.div>
  );
}
```

### 8.3 Empty State

```jsx
// components/dashboard/EmptyDashboard.jsx
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Zap } from "lucide-react";

export function EmptyDashboard() {
  const navigate = useNavigate();
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center justify-center py-24 text-center"
    >
      {/* Animated icon */}
      <motion.div
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        className="w-20 h-20 rounded-3xl bg-gradient-to-br from-blue-100 to-indigo-100
          flex items-center justify-center mb-6"
      >
        <Zap size={36} className="text-blue-500" />
      </motion.div>
      <h2 className="text-2xl font-bold text-slate-800 mb-2">
        No automations yet
      </h2>
      <p className="text-slate-500 text-sm max-w-xs mb-8">
        Describe what you want to automate in plain English and we'll build it for you.
      </p>
      <button
        onClick={() => navigate("/chat")}
        className="py-3 px-8 bg-blue-600 hover:bg-blue-700
          text-white font-semibold rounded-xl
          transition-all duration-150 active:scale-[0.98]"
      >
        Create Your First Automation
      </button>
    </motion.div>
  );
}
```

---

## 9. Page 4 — Proof Panel

### 9.1 Layout

```
┌─────────────┬──────────────────────────────────────────────┐
│   Sidebar   │  ← Back   Payment Reminder          [Run Now]│
│             ├──────────────────────────────────────────────┤
│             │                                              │
│             │  LIVE LOG (when running)                     │
│             │  ┌──────────────────────────────────────┐   │
│             │  │ 09:00:01 ✓ Read 47 rows              │   │
│             │  │ 09:00:01 ✓ Filtered to 12 customers  │   │
│             │  │ 09:00:02 ✓ Sent WhatsApp to Ravi     │   │
│             │  │ 09:00:02 ✓ Sent WhatsApp to Meena    │   │
│             │  │ ● ● ●  processing...                  │   │
│             │  └──────────────────────────────────────┘   │
│             │                                              │
│             │  EXECUTION HISTORY                           │
│             │  Mon May 12 · 12 sent · 0 errors · 3.2s    │
│             │  Mon May 5  · 9 sent · 0 errors · 2.8s     │
│             │  Mon Apr 28 · 15 sent · 1 error · 4.1s     │
│             │                                              │
└─────────────┴──────────────────────────────────────────────┘
```

### 9.2 Log Stream component

```jsx
// components/proof/LogStream.jsx
import { useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSSE } from "../../hooks/useSSE";
import { LogLine } from "./LogLine";
import { Loader2 } from "lucide-react";

export function LogStream({ jobId, isRunning }) {
  const { lines, isConnected } = useSSE(jobId, isRunning);
  const bottomRef = useRef(null);

  // Auto-scroll to bottom as new lines come in
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [lines]);

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-900 overflow-hidden">
      {/* Terminal header */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-700">
        <div className="w-3 h-3 rounded-full bg-red-500" />
        <div className="w-3 h-3 rounded-full bg-yellow-500" />
        <div className="w-3 h-3 rounded-full bg-emerald-500" />
        <span className="ml-2 text-xs text-slate-400 font-mono">
          execution log
        </span>
        {isRunning && (
          <motion.div
            animate={{ opacity: [1, 0.3, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="ml-auto flex items-center gap-1.5 text-emerald-400 text-xs"
          >
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            Live
          </motion.div>
        )}
      </div>

      {/* Log lines */}
      <div className="p-4 font-mono text-xs space-y-1 max-h-64 overflow-y-auto">
        <AnimatePresence>
          {lines.map((line, i) => (
            <LogLine key={i} line={line} index={i} />
          ))}
        </AnimatePresence>

        {isRunning && lines.length > 0 && (
          <motion.div
            animate={{ opacity: [1, 0] }}
            transition={{ duration: 0.8, repeat: Infinity }}
            className="flex items-center gap-1.5 text-slate-400"
          >
            <Loader2 size={10} className="animate-spin" />
            <span>processing...</span>
          </motion.div>
        )}

        {lines.length === 0 && !isRunning && (
          <p className="text-slate-500">No logs yet. Click Run Now to trigger the automation.</p>
        )}

        <div ref={bottomRef} />
      </div>
    </div>
  );
}
```

```jsx
// components/proof/LogLine.jsx
import { motion } from "framer-motion";

export function LogLine({ line, index }) {
  const isError = line.includes("✗") || line.toLowerCase().includes("error");
  const isSuccess = line.includes("✓");

  return (
    <motion.div
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.2, delay: index * 0.03 }}
      className={`
        ${isError   ? "text-red-400"     : ""}
        ${isSuccess ? "text-emerald-400" : ""}
        ${!isError && !isSuccess ? "text-slate-300" : ""}
      `}
    >
      {line}
    </motion.div>
  );
}
```

---

## 10. Component Architecture

### 10.1 AppShell (layout wrapper)

```jsx
// components/layout/AppShell.jsx
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";

export function AppShell({ children, title, action }) {
  return (
    <div className="flex h-screen bg-slate-50">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar title={title} action={action} />
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
```

### 10.2 Sidebar

```jsx
// components/layout/Sidebar.jsx
import { NavLink } from "react-router-dom";
import { motion } from "framer-motion";
import { MessageSquare, LayoutDashboard, Settings, LogOut, Zap } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";

const NAV_ITEMS = [
  { to: "/chat",      icon: MessageSquare, label: "New Automation" },
  { to: "/dashboard", icon: LayoutDashboard, label: "My Automations" },
  { to: "/settings",  icon: Settings, label: "Settings" },
];

export function Sidebar() {
  const { user, logout } = useAuth();

  return (
    <aside className="w-64 shrink-0 h-screen border-r border-slate-100
      bg-white flex flex-col">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-blue-600
            flex items-center justify-center">
            <Zap size={16} className="text-white" />
          </div>
          <span className="font-bold text-slate-800 text-lg">AutoFlow</span>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to}>
            {({ isActive }) => (
              <motion.div
                whileTap={{ scale: 0.97 }}
                className={`
                  flex items-center gap-3 px-3 py-2.5 rounded-xl
                  text-sm font-medium transition-colors duration-150
                  ${isActive
                    ? "bg-blue-50 text-blue-700"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-800"
                  }
                `}
              >
                <Icon size={18} />
                {label}
                {isActive && (
                  <motion.div
                    layoutId="nav-indicator"
                    className="ml-auto w-1.5 h-1.5 rounded-full bg-blue-500"
                  />
                )}
              </motion.div>
            )}
          </NavLink>
        ))}
      </nav>

      {/* User */}
      <div className="px-3 py-4 border-t border-slate-100">
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl
          hover:bg-slate-50 cursor-pointer group">
          <img
            src={user?.avatar_url || `https://api.dicebear.com/7.x/initials/svg?seed=${user?.email}`}
            alt="avatar"
            className="w-8 h-8 rounded-full"
          />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-slate-700 truncate">
              {user?.full_name || user?.email}
            </p>
            <p className="text-xs text-slate-400 truncate">{user?.email}</p>
          </div>
          <button
            onClick={logout}
            className="opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <LogOut size={14} className="text-slate-400" />
          </button>
        </div>
      </div>
    </aside>
  );
}
```

---

## 11. State Management

### 11.1 Auth state (Zustand)

```javascript
// store/authStore.js
import { create } from "zustand";

export const useAuthStore = create((set) => ({
  user: null,
  token: null,
  isAuthenticated: false,

  setAuth: (user, token) => set({
    user,
    token,
    isAuthenticated: true
  }),

  clearAuth: () => set({
    user: null,
    token: null,
    isAuthenticated: false
  })
}));
```

**Note:** Token stored in memory (Zustand state) — NOT localStorage. On page refresh, user must re-login. For better UX, store token in httpOnly cookie set by the backend.

### 11.2 Chat state (local hook)

```javascript
// hooks/useChat.js
import { useState, useCallback } from "react";
import { sendChatMessage, confirmAutomation } from "../api/chat";
import { useFileUpload } from "./useFileUpload";

export function useChat() {
  const [messages, setMessages] = useState([{
    role: "assistant",
    content: "Hi! I'm AutoFlow. Tell me what you want to automate and I'll set it up for you. You can also upload your data file above."
  }]);
  const [isLoading, setIsLoading] = useState(false);
  const [dryRunPreview, setDryRunPreview] = useState(null);
  const [pendingRecipe, setPendingRecipe] = useState(null);
  const { uploadedFile } = useFileUpload();

  const sendMessage = useCallback(async (text) => {
    const newMessages = [...messages, { role: "user", content: text }];
    setMessages(newMessages);
    setIsLoading(true);

    try {
      const response = await sendChatMessage({
        messages: newMessages,
        file_id: uploadedFile?.file_id
      });

      if (response.type === "message") {
        setMessages([...newMessages, {
          role: "assistant",
          content: response.content
        }]);
      } else if (response.type === "ready_for_dry_run") {
        setPendingRecipe(response.recipe);
        setDryRunPreview(response.preview);
        setMessages([...newMessages, {
          role: "assistant",
          content: "I've analyzed your data. Here's a preview of what would happen:",
          preview: response.preview
        }]);
      } else if (response.type === "automation_created") {
        setMessages([...newMessages, {
          role: "assistant",
          content: `✓ Your automation "${response.name}" is live! It will run ${formatSchedule(response.schedule)}.`,
          automationId: response.job_id
        }]);
        setPendingRecipe(null);
        setDryRunPreview(null);
      }
    } catch (err) {
      setMessages([...newMessages, {
        role: "assistant",
        content: "Something went wrong. Please try again."
      }]);
    } finally {
      setIsLoading(false);
    }
  }, [messages, uploadedFile]);

  const confirmDeploy = useCallback(async () => {
    if (!pendingRecipe) return;
    setIsLoading(true);
    const response = await confirmAutomation(pendingRecipe, uploadedFile?.file_id);
    setMessages(prev => [...prev, {
      role: "assistant",
      content: `✓ Deployed! "${response.name}" is now scheduled.`,
      automationId: response.job_id
    }]);
    setPendingRecipe(null);
    setDryRunPreview(null);
    setIsLoading(false);
  }, [pendingRecipe, uploadedFile]);

  return { messages, sendMessage, isLoading, dryRunPreview, confirmDeploy };
}
```

### 11.3 Automations (React Query)

```javascript
// hooks/useAutomations.js
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as automationsApi from "../api/automations";

export function useAutomations() {
  return useQuery({
    queryKey: ["automations"],
    queryFn: automationsApi.listAutomations,
    refetchInterval: 30_000  // refresh every 30 seconds
  });
}

export function useRunNow(jobId) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => automationsApi.runNow(jobId),
    onSuccess: () => qc.invalidateQueries(["automations"])
  });
}

export function usePauseResume() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ jobId, action }) =>
      action === "pause"
        ? automationsApi.pause(jobId)
        : automationsApi.resume(jobId),
    onSuccess: () => qc.invalidateQueries(["automations"])
  });
}
```

---

## 12. API Integration

```javascript
// api/client.js
import axios from "axios";
import { useAuthStore } from "../store/authStore";

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000",
  timeout: 30_000
});

// Attach JWT to every request
apiClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 — redirect to login
apiClient.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().clearAuth();
      window.location.href = "/";
    }
    return Promise.reject(error);
  }
);
```

---

## 13. OAuth Integration

### 13.1 OAuth Buttons component

```jsx
// components/auth/OAuthButtons.jsx
import { motion } from "framer-motion";

export function OAuthButtons() {
  const handleGoogle = () => {
    window.location.href = `${import.meta.env.VITE_API_URL}/auth/google`;
  };

  const handleGitHub = () => {
    window.location.href = `${import.meta.env.VITE_API_URL}/auth/github`;
  };

  return (
    <div className="space-y-3">
      <OAuthButton
        onClick={handleGoogle}
        icon={<GoogleIcon />}
        label="Continue with Google"
      />
      <OAuthButton
        onClick={handleGitHub}
        icon={<GitHubIcon />}
        label="Continue with GitHub"
      />
    </div>
  );
}

function OAuthButton({ onClick, icon, label }) {
  return (
    <motion.button
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="w-full flex items-center justify-center gap-3
        py-3 px-5 rounded-xl border border-slate-200
        hover:border-slate-300 hover:bg-slate-50
        text-slate-700 text-sm font-medium
        transition-all duration-150"
    >
      {icon}
      {label}
    </motion.button>
  );
}
```

### 13.2 OAuth Callback Handler

After Google/GitHub redirect, the backend sends the user to:
`/auth/callback?token=xxx`

```jsx
// pages/OAuthCallback.jsx
import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export function OAuthCallback() {
  const [params] = useSearchParams();
  const { loginWithToken } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const token = params.get("token");
    if (token) {
      loginWithToken(token);      // decode JWT, set auth state
      navigate("/dashboard");
    } else {
      navigate("/?error=oauth_failed");
    }
  }, []);

  return (
    <div className="flex items-center justify-center h-screen">
      <div className="text-center">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent
          rounded-full animate-spin mx-auto mb-4" />
        <p className="text-slate-500 text-sm">Signing you in...</p>
      </div>
    </div>
  );
}
```

---

## 14. SSE Live Log Handling

```javascript
// hooks/useSSE.js
import { useState, useEffect, useRef } from "react";
import { useAuthStore } from "../store/authStore";

export function useSSE(jobId, enabled = false) {
  const [lines, setLines] = useState([]);
  const [isConnected, setIsConnected] = useState(false);
  const esRef = useRef(null);
  const token = useAuthStore(s => s.token);

  useEffect(() => {
    if (!enabled || !jobId) return;

    setLines([]);

    // SSE doesn't support custom headers natively
    // Pass token as query param (backend validates it)
    const url = `${import.meta.env.VITE_API_URL}/api/logs/${jobId}/stream?token=${token}`;
    const es = new EventSource(url);
    esRef.current = es;

    es.onopen = () => setIsConnected(true);

    es.onmessage = (event) => {
      if (event.data === "__DONE__") {
        es.close();
        setIsConnected(false);
        return;
      }
      if (event.data === "__HEARTBEAT__") return;
      setLines(prev => [...prev, event.data]);
    };

    es.onerror = () => {
      setIsConnected(false);
      es.close();
    };

    return () => {
      es.close();
      setIsConnected(false);
    };
  }, [jobId, enabled, token]);

  return { lines, isConnected };
}
```

---

## 15. Animation Guidelines

### 15.1 Page transitions

Every page change uses a fade + slide animation:

```jsx
// In each page component:
<motion.div
  initial={{ opacity: 0, y: 12 }}
  animate={{ opacity: 1, y: 0 }}
  exit={{ opacity: 0, y: -8 }}
  transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
>
  {/* page content */}
</motion.div>
```

### 15.2 List animations (stagger)

Cards and list items stagger their entrance:

```jsx
{automations.map((a, i) => (
  <AutomationCard key={a.id} automation={a} index={i} />
  // Card uses: delay: index * 0.07
))}
```

### 15.3 Chat message entrance

Every new message slides up and fades in:

```jsx
initial={{ opacity: 0, y: 12, scale: 0.97 }}
animate={{ opacity: 1, y: 0, scale: 1 }}
transition={{ duration: 0.3 }}
```

### 15.4 Button interactions

All buttons use `active:scale-[0.97]` for satisfying press feel. CTA buttons use `whileTap={{ scale: 0.97 }}` from Framer Motion.

### 15.5 Typing indicator

```jsx
// components/chat/TypingIndicator.jsx
export function TypingIndicator() {
  return (
    <div className="flex items-end gap-2.5">
      <div className="w-8 h-8 rounded-full bg-gradient-to-br
        from-blue-500 to-indigo-600 flex items-center justify-center">
        <Bot size={16} className="text-white" />
      </div>
      <div className="flex items-center gap-1 px-4 py-3
        rounded-2xl rounded-bl-sm bg-slate-100">
        {[0, 1, 2].map(i => (
          <motion.div
            key={i}
            className="w-2 h-2 rounded-full bg-slate-400"
            animate={{ y: [0, -6, 0] }}
            transition={{
              duration: 0.8,
              repeat: Infinity,
              delay: i * 0.15,
              ease: "easeInOut"
            }}
          />
        ))}
      </div>
    </div>
  );
}
```

### 15.6 Success celebration

When automation is deployed, show a brief celebration:

```jsx
// Confetti-like effect using Framer Motion
// Particles scatter from the Deploy button on click
```

---

## 16. Responsive Design

### 16.1 Breakpoints (Tailwind defaults)

```
sm:  640px   — small tablets
md:  768px   — tablets
lg:  1024px  — laptops
xl:  1280px  — desktops
```

### 16.2 Sidebar behavior

| Screen | Sidebar |
|---|---|
| Mobile (< 768px) | Hidden. Bottom nav bar instead. |
| Tablet (768px–1024px) | Icon-only sidebar (collapsed) |
| Desktop (> 1024px) | Full sidebar with labels |

### 16.3 Chat layout

| Screen | Layout |
|---|---|
| Mobile | Full screen. File upload collapsible above chat. |
| Tablet | Same as mobile but with sidebar |
| Desktop | Two-column: chat left, file preview right |

### 16.4 Dashboard grid

```jsx
<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
  {/* automation cards */}
</div>
```

### 16.5 Mobile bottom navigation

```jsx
// Only visible on mobile (md:hidden)
<nav className="fixed bottom-0 left-0 right-0 bg-white border-t
  border-slate-100 px-4 py-2 flex md:hidden">
  <NavItem to="/chat"      icon={MessageSquare} label="Chat" />
  <NavItem to="/dashboard" icon={LayoutDashboard} label="Automations" />
  <NavItem to="/settings"  icon={Settings} label="Settings" />
</nav>
```

---

## 17. Error Handling UX

| Error | What user sees |
|---|---|
| Network error | Toast: "Connection lost. Check your internet." with retry button |
| 401 Unauthorized | Redirect to login with toast: "Session expired. Please sign in again." |
| 403 Forbidden | Toast: "You don't have permission to do that." |
| File wrong format | Inline error under upload zone: "Please upload a CSV file." |
| File too large | Inline error: "File too large. Maximum 5MB." |
| Chat LLM error | Assistant bubble: "I'm having trouble right now. Please try again." |
| Dry run fails | Preview card shows error with which column was missing |
| Automation run fails | Red log line in proof panel with error detail |

### Toast notifications (Sonner)

```jsx
// In main.jsx
import { Toaster } from "sonner";

<Toaster
  position="top-right"
  toastOptions={{
    style: { borderRadius: "12px", fontSize: "14px" },
    duration: 4000
  }}
/>

// Usage anywhere:
import { toast } from "sonner";
toast.success("Automation deployed!");
toast.error("Something went wrong.");
```

---

## 18. Loading States

| Component | Loading state |
|---|---|
| Dashboard loading | 3 skeleton cards with shimmer animation |
| Chat sending | Typing indicator (3 bouncing dots) |
| File uploading | Progress bar inside upload zone |
| Dry run running | "Analyzing your data..." with spinner in preview card |
| Deploy button | Spinner replaces icon, text changes to "Deploying..." |
| Run Now button | Spinner, disabled while running |

### Skeleton shimmer

```jsx
// components/ui/SkeletonCard.jsx
export function SkeletonCard() {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-5 space-y-4">
      <div className="flex justify-between">
        <div className="h-4 bg-slate-100 rounded-lg w-36 animate-pulse" />
        <div className="h-5 bg-slate-100 rounded-full w-16 animate-pulse" />
      </div>
      <div className="space-y-2">
        <div className="h-3 bg-slate-100 rounded w-28 animate-pulse" />
        <div className="h-3 bg-slate-100 rounded w-20 animate-pulse" />
      </div>
      <div className="flex gap-2">
        <div className="h-8 bg-slate-100 rounded-xl flex-1 animate-pulse" />
        <div className="h-8 w-8 bg-slate-100 rounded-xl animate-pulse" />
        <div className="h-8 w-16 bg-slate-100 rounded-xl animate-pulse" />
      </div>
    </div>
  );
}
```

---

## 19. Deployment

```bash
# Build
npm run build

# vercel.json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }],
  "env": {
    "VITE_API_URL": "https://your-backend.railway.app"
  }
}
```

**Environment variables:**
```
VITE_API_URL=https://your-railway-backend-url.app
```

**Deploy:**
```bash
npm install -g vercel
vercel --prod
```

OAuth redirect URLs to register:
- Google Console: `https://your-backend.railway.app/auth/google/callback`
- GitHub Settings: `https://your-backend.railway.app/auth/github/callback`

---

*AutoFlow Frontend PRD — v1.0 — Final Year Engineering Project*
