# AutoFlow — AI / ML PRD
> **Version:** 1.0 | **Stack:** Groq API · Llama 3 · Pydantic v2 · Python 3.11+
> **Status:** Final Year Engineering Project — Implementation Ready

---

## Table of Contents

1. [AI System Overview](#1-ai-system-overview)
2. [Model Selection](#2-model-selection)
3. [Conversation Design](#3-conversation-design)
4. [System Prompt Engineering](#4-system-prompt-engineering)
5. [Dynamic Prompt from Block Registry](#5-dynamic-prompt-from-block-registry)
6. [Recipe Extraction and Parsing](#6-recipe-extraction-and-parsing)
7. [Retry Mechanism](#7-retry-mechanism)
8. [Input / Output Formats](#8-input--output-formats)
9. [Failure Cases and Mitigations](#9-failure-cases-and-mitigations)
10. [Evaluation Metrics](#10-evaluation-metrics)
11. [Latency and Cost](#11-latency-and-cost)
12. [Swappable Provider Design](#12-swappable-provider-design)

---

## 1. AI System Overview

### What the AI does

The AI layer has exactly one responsibility:

> **Read the conversation history and either ask the next question or output a structured JSON recipe when it has enough information.**

That is the entire scope of the AI in AutoFlow. It does not write code. It does not call external APIs. It does not execute automations. It is a **language-to-structure converter** wrapped in a conversational interface.

### What the AI does NOT do

- Does not execute any code
- Does not call Twilio, SMTP, or any external service
- Does not access the user's database or files
- Does not make decisions about how to run automations
- Does not generate Python scripts

### The separation principle

```
AI layer         →    produces JSON recipe
                              ↓
Execution layer  →    reads JSON, runs blocks, produces results
```

These two layers never cross. The AI never reaches into the execution layer. The execution layer never calls the AI. They communicate through one validated JSON object.

---

## 2. Model Selection

### Primary: Groq API with Llama 3 (Recommended)

**Why Groq:**
- Free tier: 14,400 requests per day — more than enough for a college project
- Extremely fast: ~200-400ms response time (faster than most paid APIs)
- OpenAI-compatible API format — easy to switch providers
- No installation required — just an API key from console.groq.com
- Runs Llama 3 8B and 70B models

**Model to use:** `llama3-8b-8192`
- 8B parameters — sufficient for structured JSON extraction
- 8192 token context window — handles long conversations
- Fast and free

### Secondary: OpenAI GPT-4o-mini

- More reliable JSON compliance than open-source models
- Cost: ~$0.15 per million input tokens — practically free for demo usage
- Best choice if Groq has reliability issues during demo

### Local fallback: Ollama

- Completely free, no API key, data never leaves server
- Requires 8GB RAM, ~4-5GB disk for the model
- Slower (~2-5 seconds on CPU)
- Good for development when offline

### Comparison Table

| Property | Groq (Llama 3) | OpenAI GPT-4o-mini | Ollama (local) |
|---|---|---|---|
| Cost | Free (14,400/day) | ~$0.15/million tokens | Free forever |
| Latency | ~300ms | ~1-2s | ~2-5s (CPU) |
| JSON reliability | Good | Excellent | Good |
| Privacy | Data to Groq servers | Data to OpenAI | Fully local |
| Setup | API key only | API key only | Install + pull model |
| Recommended for | Demo + production | Production fallback | Development |

---

## 3. Conversation Design

### 3.1 How the conversation works

The system maintains the full message history in the frontend React state. Every time the user sends a message, the entire history is sent to the backend, which prepends the system prompt and calls the LLM.

The LLM reads the full context and makes one decision:

**Option A — More information needed:** Returns a natural language question as plain text.

**Option B — All information collected:** Returns `READY:` followed by the complete JSON recipe.

The backend checks which option was returned and routes accordingly.

### 3.2 Conversation state machine

```
START
  ↓
User describes intent (any level of detail)
  ↓
LLM identifies which block template fits
  ↓
LLM asks for missing required params ONE AT A TIME
  ↓ (repeat until all params collected)
LLM outputs READY: { ...recipe JSON... }
  ↓
Backend validates JSON with Pydantic
  ↓ (if valid)
Backend runs dry run on user's real data
  ↓
System shows preview to user
  ↓
User confirms → automation deployed
  OR
User says "change X" → modify recipe → re-dry-run
```

### 3.3 Example full conversation

```
User:     "I want to remind customers who haven't paid"
AutoFlow: "Got it — payment reminders! How many days overdue should 
           a customer be before they receive a reminder?"

User:     "More than 10 days"
AutoFlow: "Should I send the reminder via WhatsApp or Email?"

User:     "WhatsApp please"
AutoFlow: "What should the message say? You can use {name}, {amount}, 
           and {days_overdue} as placeholders for the customer's details."

User:     "Hi {name}, your payment of ₹{amount} is {days_overdue} days 
           overdue. Please clear it at the earliest."
AutoFlow: "Got it. Does your customer data have a column showing 
           whether someone has already paid? If so, what's it called?"

User:     "Yes, it's called payment_status and paid ones say 'paid'"
AutoFlow: "Perfect. When should this reminder run — every day, or 
           on a specific day of the week?"

User:     "Every Monday at 9am"
AutoFlow: "Here's what I'll set up:
           • Read your customer file
           • Filter: overdue by more than 10 days
           • Filter: exclude customers with payment_status = 'paid'
           • Send WhatsApp to remaining customers
           • Run every Monday at 9am
           
           Want me to preview this on your actual data first?"

User:     "Yes, show me the preview"
→ [System runs dry run, shows which customers would be messaged]

User:     "Looks good, deploy it"
→ [Automation created and scheduled]
```

---

## 4. System Prompt Engineering

### 4.1 The full system prompt

```python
# llm/prompts.py

def build_system_prompt(registry: dict) -> str:
    # Build block descriptions from registry dynamically
    blocks_text = build_blocks_description(registry)

    return f"""You are AutoFlow, a friendly automation assistant for small businesses in India.

Your job is to help users create automations through natural conversation.
You collect the required information, then output a precise JSON recipe.

## Your personality
- Friendly and helpful, not robotic
- Use simple, clear language
- Be encouraging when users describe their needs
- If something is ambiguous, make a reasonable assumption and mention it

## Conversation rules
- Ask ONE question at a time — never multiple questions in one message
- Make reasonable assumptions where obvious:
  - "Monday morning" = Monday at 9am
  - "every day" = daily at 8am
  - "overdue" without specifying days = more than 7 days
  - Indian phone numbers without +91 → add +91 prefix
- If the user's column names are unclear, ask what column has the relevant data
- Always confirm your understanding before outputting READY:

## Available building blocks
{blocks_text}

## Required information per block type

### For send_whatsapp:
- date_column: which column has due/expiry dates
- days: how many days overdue before sending
- status_column: column that shows payment status (optional but ask)
- exclude_value: value meaning "already paid/done" (e.g. "paid")
- message_template: the WhatsApp message with {{name}}, {{amount}} placeholders
- phone_column: which column has phone numbers
- schedule: which day(s) and what time

### For send_email:
- Same filters as above
- recipient_email: who receives the email (single address or per-row)
- subject: email subject line
- schedule: when to run

### For generate_pdf:
- title: name for the PDF report
- recipient_email: who receives it
- schedule: when to generate and send

## Output format
When you have ALL required information, output EXACTLY this format on a single line:

READY: {{"name": "...", "steps": [...], "schedule": {{...}}}}

RULES for READY output:
- Start with exactly "READY: " (with a space after the colon)
- The JSON must be complete and valid
- Only use blocks from the available list above
- Steps must be in order: source → filter(s) → action → write_log
- Never output READY until you have confirmed all required fields
- If the user asks to change something after READY, update and re-output READY

## Example READY output
READY: {{"name": "Monday Payment Reminder", "steps": [{{"block": "read_csv", "params": {{"path": "{{{{file_path}}}}"}} }}, {{"block": "filter_by_days_overdue", "params": {{"date_column": "due_date", "days": 7}} }}, {{"block": "filter_by_status", "params": {{"status_column": "payment_status", "exclude_value": "paid"}} }}, {{"block": "send_whatsapp", "params": {{"message_template": "Hi {{name}}, your payment of ₹{{amount}} is overdue.", "phone_column": "phone"}} }}, {{"block": "write_log", "params": {{}} }}], "schedule": {{"type": "cron", "day_of_week": "mon", "hour": 9, "minute": 0}} }}
"""


def build_blocks_description(registry: dict) -> str:
    lines = []
    for name, info in registry.items():
        lines.append(f"- **{name}**: {info['description']}")
        if info.get("params"):
            lines.append(f"  Params: {', '.join(info['params'])}")
    return "\n".join(lines)
```

---

## 5. Dynamic Prompt from Block Registry

The system prompt is **never hardcoded** with specific block names. It reads the registry at runtime and injects the current list of available blocks. This means adding a new block to `BLOCK_REGISTRY` automatically makes it available to the LLM — no prompt changes needed.

```python
# llm/prompts.py

from engine.registry import BLOCK_REGISTRY

def get_system_prompt() -> str:
    return build_system_prompt(BLOCK_REGISTRY)
```

When a new block `send_telegram` is added to the registry, the next conversation will automatically include it in the LLM's available tools.

---

## 6. Recipe Extraction and Parsing

### 6.1 LLM client implementation

```python
# llm/client.py
import httpx, os

GROQ_API_KEY = os.environ["GROQ_API_KEY"]
GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"

async def call_llm(messages: list[dict], temperature: float = 0.2) -> str:
    """
    Call Groq API with message history.
    Returns the assistant's reply as a string.
    """
    async with httpx.AsyncClient(timeout=20.0) as client:
        response = await client.post(
            GROQ_URL,
            headers={
                "Authorization": f"Bearer {GROQ_API_KEY}",
                "Content-Type": "application/json"
            },
            json={
                "model": "llama3-8b-8192",
                "messages": messages,
                "temperature": temperature,
                "max_tokens": 800,
                "stream": False
            }
        )
        response.raise_for_status()
        return response.json()["choices"][0]["message"]["content"]
```

### 6.2 Conversation handler

```python
# llm/conversation.py
import json
from llm.client import call_llm
from llm.prompts import get_system_prompt
from llm.recipe_parser import extract_recipe
from schemas.recipe import Recipe

async def get_next_turn(
    messages: list[dict],
    user_id: str,
    file_id: str | None = None
) -> dict:
    """
    Process one turn of the conversation.
    Returns either a chat message or triggers automation creation.
    """
    # Build full message list with system prompt
    full_messages = [
        {"role": "system", "content": get_system_prompt()}
    ] + messages

    # Call LLM
    reply = await call_llm(full_messages, temperature=0.2)

    # Check if LLM has collected everything
    if reply.strip().startswith("READY:"):
        return await handle_ready(reply, user_id, file_id, messages)
    else:
        # Continue conversation
        return {
            "type": "message",
            "content": reply
        }


async def handle_ready(
    reply: str,
    user_id: str,
    file_id: str | None,
    messages: list[dict]
) -> dict:
    """
    LLM signalled it has all the information.
    Extract, validate, and prepare for dry run.
    """
    recipe_dict, error = extract_recipe(reply)

    if error:
        # First retry — tell LLM what went wrong
        retry_reply = await retry_with_error(messages, error)
        if retry_reply.strip().startswith("READY:"):
            recipe_dict, error = extract_recipe(retry_reply)
            if error:
                return {
                    "type": "message",
                    "content": "I had trouble formatting the automation details. Could you describe what you want again from the beginning?"
                }
        else:
            return {"type": "message", "content": retry_reply}

    # Validate with Pydantic
    try:
        recipe = Recipe(**recipe_dict)
    except Exception as e:
        return {
            "type": "message",
            "content": f"I made an error with the automation setup. Let me fix it — {str(e)[:100]}"
        }

    # Return recipe ready for dry run confirmation
    return {
        "type": "ready_for_dry_run",
        "recipe": recipe.dict(),
        "file_id": file_id
    }


async def retry_with_error(messages: list[dict], error: str) -> str:
    """Retry LLM call with the error appended."""
    retry_messages = [
        {"role": "system", "content": get_system_prompt()}
    ] + messages + [
        {
            "role": "user",
            "content": f"The JSON you output had an error: {error}. Please output READY: with corrected valid JSON."
        }
    ]
    return await call_llm(retry_messages, temperature=0.1)
```

### 6.3 Recipe parser

```python
# llm/recipe_parser.py
import json, re

def extract_recipe(llm_reply: str) -> tuple[dict | None, str | None]:
    """
    Extract JSON from READY: prefix.
    Returns (recipe_dict, None) on success or (None, error_string) on failure.
    """
    try:
        # Strip the READY: prefix
        raw = llm_reply.strip()
        if not raw.startswith("READY:"):
            return None, "Reply did not start with READY:"

        json_str = raw[len("READY:"):].strip()

        # Handle case where LLM wraps in markdown code fences
        if json_str.startswith("```"):
            json_str = re.sub(r"```(?:json)?", "", json_str).strip().rstrip("`").strip()

        recipe = json.loads(json_str)
        return recipe, None

    except json.JSONDecodeError as e:
        return None, f"Invalid JSON: {str(e)}"
    except Exception as e:
        return None, f"Parse error: {str(e)}"
```

---

## 7. Retry Mechanism

### 7.1 Retry flow

```
LLM call 1
    ↓
Reply starts with READY: ?
    ├── NO  → Continue conversation (ask next question)
    └── YES → Try to parse JSON
                    ↓
              Parse succeeds?
                    ├── YES → Pydantic validate
                    │              ↓
                    │         Valid? → proceed to dry run
                    │         Invalid? → retry with validation error
                    │
                    └── NO  → LLM call 2 (retry with error message)
                                    ↓
                              Parse succeeds?
                                    ├── YES → Pydantic validate → proceed
                                    └── NO  → Return friendly error message to user
```

### 7.2 Maximum retries

- **JSON parse failures:** 1 retry
- **Pydantic validation failures:** 1 retry
- **Total maximum LLM calls per turn:** 2
- **After 2 failures:** Return user-friendly message asking them to rephrase

This prevents infinite loops and runaway API costs.

---

## 8. Input / Output Formats

### 8.1 Input to LLM (messages array)

```json
[
  {
    "role": "system",
    "content": "You are AutoFlow... [full system prompt]"
  },
  {
    "role": "user",
    "content": "I want to send payment reminders to overdue customers"
  },
  {
    "role": "assistant",
    "content": "How many days overdue should a customer be before receiving a reminder?"
  },
  {
    "role": "user",
    "content": "More than 7 days"
  }
]
```

### 8.2 Output from LLM — conversation continues

```
How should the reminder be sent — WhatsApp or Email?
```

Plain text. No formatting. Just a question.

### 8.3 Output from LLM — ready to build

```
READY: {"name": "Payment Reminder", "steps": [{"block": "read_csv", "params": {"path": "{{file_path}}"}}, {"block": "filter_by_days_overdue", "params": {"date_column": "due_date", "days": 7}}, {"block": "filter_by_status", "params": {"status_column": "payment_status", "exclude_value": "paid"}}, {"block": "send_whatsapp", "params": {"message_template": "Hi {name}, your ₹{amount} payment is overdue.", "phone_column": "phone"}}, {"block": "write_log", "params": {}}], "schedule": {"type": "cron", "day_of_week": "mon", "hour": 9, "minute": 0}}
```

Single line. `READY:` prefix. Raw JSON. No markdown fences.

---

## 9. Failure Cases and Mitigations

| Failure | Cause | Mitigation |
|---|---|---|
| LLM outputs invalid JSON | Model adds explanation text around JSON | Strip READY: prefix, handle markdown fences, retry once |
| LLM invents a block name | Hallucination | Pydantic validator checks against registry; rejected with error returned to LLM |
| LLM asks multiple questions at once | Instruction not followed | System prompt explicitly says ONE question. Acceptable — user can answer both. |
| LLM makes wrong assumption about column names | Mismatch between prompt and actual data | Dry run catches this — block throws error if column not found |
| LLM uses wrong schedule format | "9am Monday" → wrong cron | Schedule schema validates hour 0-23, day_of_week in valid set |
| Groq API is down | External service | Catch httpx errors, return: "AI service temporarily unavailable. Try again in a moment." |
| Rate limit hit on Groq free tier | Too many requests | 429 response from Groq → return friendly message, suggest waiting |
| Very long conversation | Context window filled | 8192 token limit on llama3-8b. Summarize early turns if approaching limit. |

---

## 10. Evaluation Metrics

### 10.1 What to measure

| Metric | Description | Target |
|---|---|---|
| READY: output rate | % of conversations that successfully reach READY | > 90% |
| JSON parse success rate | % of READY outputs with valid parseable JSON | > 95% |
| Schema validation pass rate | % of parsed JSONs that pass Pydantic | > 90% |
| Retry utilisation rate | % of calls that needed a retry | < 10% |
| Average turns to READY | How many messages before READY is output | < 8 turns |
| Average conversation latency | End-to-end time from send to reply | < 2 seconds |

### 10.2 How to test during development

Write a test set of 20 different user sentences covering all block types. Run them through the conversation system. Measure JSON parse success rate and schema pass rate.

```python
# tests/test_llm_accuracy.py
TEST_SENTENCES = [
    "Remind overdue customers every Monday",
    "Alert me when stock goes below 50 units",
    "Generate a weekly sales PDF on Fridays",
    "Send WhatsApp to customers who haven't paid in 10 days",
    "Email a report every Sunday evening",
    # ... 15 more variations
]

async def test_recipe_extraction():
    for sentence in TEST_SENTENCES:
        messages = [{"role": "user", "content": sentence}]
        result = await get_next_turn(messages, user_id="test")
        # Should either ask a question (type=message) or be ready
        assert result["type"] in ("message", "ready_for_dry_run")
```

---

## 11. Latency and Cost

### 11.1 Latency breakdown per conversation turn

| Step | Time |
|---|---|
| Frontend → backend network | ~50ms |
| Backend → Groq API | ~200-400ms |
| Groq inference | ~200-500ms |
| Backend parsing + validation | ~10ms |
| Backend → frontend response | ~50ms |
| **Total per turn** | **~500ms - 1s** |

This is faster than ChatGPT's typical response time. Users will perceive it as instant.

### 11.2 Cost estimate for entire project

| Usage | Groq (free) | OpenAI GPT-4o-mini |
|---|---|---|
| Development (1000 calls) | Free | ~$0.01 |
| Demo day (200 calls) | Free | ~$0.002 |
| 1 month live (5000 calls) | Free | ~$0.05 |

Cost is effectively zero for this project regardless of provider.

---

## 12. Swappable Provider Design

The LLM client is designed so that switching providers requires changing **one line** — the API URL and model name.

```python
# config.py
class Settings:
    LLM_PROVIDER: str = "groq"   # groq | openai | ollama

    # Groq
    GROQ_API_KEY: str = ""
    GROQ_MODEL: str = "llama3-8b-8192"
    GROQ_URL: str = "https://api.groq.com/openai/v1/chat/completions"

    # OpenAI
    OPENAI_API_KEY: str = ""
    OPENAI_MODEL: str = "gpt-4o-mini"
    OPENAI_URL: str = "https://api.openai.com/v1/chat/completions"

    # Ollama (local)
    OLLAMA_MODEL: str = "llama3"
    OLLAMA_URL: str = "http://localhost:11434/v1/chat/completions"

settings = Settings()
```

```python
# llm/client.py
async def call_llm(messages: list[dict], temperature: float = 0.2) -> str:
    provider = settings.LLM_PROVIDER

    if provider == "groq":
        url, key, model = settings.GROQ_URL, settings.GROQ_API_KEY, settings.GROQ_MODEL
    elif provider == "openai":
        url, key, model = settings.OPENAI_URL, settings.OPENAI_API_KEY, settings.OPENAI_MODEL
    elif provider == "ollama":
        url, key, model = settings.OLLAMA_URL, "", settings.OLLAMA_MODEL

    headers = {"Content-Type": "application/json"}
    if key:
        headers["Authorization"] = f"Bearer {key}"

    async with httpx.AsyncClient(timeout=20.0) as client:
        response = await client.post(
            url,
            headers=headers,
            json={
                "model": model,
                "messages": messages,
                "temperature": temperature,
                "max_tokens": 800
            }
        )
        return response.json()["choices"][0]["message"]["content"]
```

Switch providers by changing `LLM_PROVIDER` env var. No other code changes.

---

*AutoFlow AI/ML PRD — v1.0 — Final Year Engineering Project*
