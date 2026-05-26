BLOCK_REGISTRY = {

    # ── SOURCES ──────────────────────────────────────────────────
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

    # ── FILTERS ──────────────────────────────────────────────────
    "filter_by_value_below": {
        "category": "filters",
        "description": (
            "Keep only rows where a numeric column is BELOW a threshold. "
            "Use this for: attendance below 75%, stock below 50, "
            "score below pass mark, salary below amount, "
            "any situation where a number being too LOW triggers action."
        ),
        "params": ["column", "threshold"],
        "input": "dataframe",
        "output": "dataframe"
    },
    "filter_by_value_above": {
        "category": "filters",
        "description": (
            "Keep only rows where a numeric column is ABOVE a threshold. "
            "Use this for: temperature above limit, age above cutoff, "
            "any situation where a number being too HIGH triggers action."
        ),
        "params": ["column", "threshold"],
        "input": "dataframe",
        "output": "dataframe"
    },
    "filter_by_days_overdue": {
        "category": "filters",
        "description": (
            "Keep rows where a date column is more than N days in the past. "
            "Use this for: payment overdue, deadline passed, "
            "subscription expired, follow-up needed."
        ),
        "params": ["date_column", "days"],
        "input": "dataframe",
        "output": "dataframe"
    },
    "filter_by_status": {
        "category": "filters",
        "description": (
            "Exclude rows where a status column equals a specific value. "
            "Use this for: skip paid customers, skip completed tasks, "
            "skip active subscriptions, remove already-processed rows."
        ),
        "params": ["status_column", "exclude_value"],
        "input": "dataframe",
        "output": "dataframe"
    },
    "filter_by_column_match": {
        "category": "filters",
        "description": (
            "Keep only rows where a column exactly matches a value. "
            "Use this for: filter by department, class, region, "
            "category, type, or any exact match condition."
        ),
        "params": ["column", "value"],
        "input": "dataframe",
        "output": "dataframe"
    },
    "filter_by_date_equals_today": {
        "category": "filters",
        "description": (
            "Keep rows where a date column matches today's date. "
            "Use this for: birthday greetings today (set ignore_year to True), "
            "anniversary alerts (ignore_year True), or exact events happening today (ignore_year False)."
        ),
        "params": ["date_column", "ignore_year"],
        "input": "dataframe",
        "output": "dataframe"
    },

    # ── ACTIONS ──────────────────────────────────────────────────
    "send_email": {
        "category": "actions",
        "description": (
            "Send an email to each row using an email address column. "
            "Use this for: parent email alerts, employee notifications, "
            "customer updates, any situation with an email column in the data. "
            "recipient_email_column must be the COLUMN NAME that contains email addresses."
        ),
        "params": ["recipient_email_column", "subject", "message_template"],
        "input": "dataframe",
        "output": "results"
    },
    "send_telegram": {
        "category": "actions",
        "description": (
            "Send a Telegram message to each row using a chat_id column. "
            "Use this for: automated alerts to specific users or groups. "
            "chat_id_column must be the COLUMN NAME that contains Telegram chat IDs."
        ),
        "params": ["message_template", "chat_id_column"],
        "input": "dataframe",
        "output": "results"
    },
    "generate_pdf": {
        "category": "actions",
        "description": (
            "Generate a PDF report from the data and email it. "
            "Use this for: salary slips, weekly reports, "
            "attendance summaries, sales reports, certificates."
        ),
        "params": ["title", "recipient_email"],
        "input": "dataframe",
        "output": "file"
    },

    # ── OUTPUTS ──────────────────────────────────────────────────
    "write_log": {
        "category": "outputs",
        "description": "Record what happened during this execution to the activity log. Always the last step.",
        "params": [],
        "input": "any",
        "output": "none"
    }
}


def get_category(block_name: str) -> str:
    if block_name in BLOCK_REGISTRY:
        return BLOCK_REGISTRY[block_name]["category"]
    raise ValueError(f"Block '{block_name}' not found in registry. "
                     f"Available: {list(BLOCK_REGISTRY.keys())}")
