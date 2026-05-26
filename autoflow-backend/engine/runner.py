import importlib
import pandas as pd
from engine.registry import BLOCK_REGISTRY, get_category
from app.security.encryption import decrypt_credential
import json
from app.core.config import settings

def execute_recipe(
    recipe: dict,
    credentials: dict,
    file_path: str,
    dry_run: bool = False,
    log_callback=None
) -> dict:
    
    context = {}
    log_lines = []
    error_count = 0
    sent_count = 0
    skipped_count = 0

    def log(msg: str):
        log_lines.append(msg)
        if log_callback:
            log_callback(msg)

    # Use the automation's own name in the log — NOT a template name
    automation_name = recipe.get("name", "Automation")
    prefix = "[DRY RUN] " if dry_run else ""
    log(f"{prefix}Starting '{automation_name}'...")

    for step in recipe["steps"]:
        block_name = step["block"]
        params = step.get("params", {}).copy()

        # Validate block exists
        if block_name not in BLOCK_REGISTRY:
            log(f"! Unknown block: {block_name}")
            error_count += 1
            break

        # ── Inject credentials based on which block is running ──

        if block_name == "send_email":
            try:
                # Cleanup any conflicting keys from legacy recipes
                params.pop("smtp_password", None)
                params.pop("smtp_pass", None)

                smtp_key = credentials.get("smtp")
                if smtp_key:
                    decrypted = decrypt_credential(smtp_key)
                    smtp_creds = json.loads(decrypted) if isinstance(decrypted, str) and decrypted.startswith("{") else decrypted
                    params["smtp_host"]     = smtp_creds.get("host")
                    params["smtp_port"]     = smtp_creds.get("port", 587)
                    params["smtp_user"]     = smtp_creds.get("user")
                    params["smtp_pass"]     = smtp_creds.get("password")
                else:
                    # Fallback to system settings from .env
                    params["smtp_host"]     = settings.smtp_host
                    params["smtp_port"]     = settings.smtp_port
                    params["smtp_user"]     = settings.smtp_username
                    params["smtp_pass"]     = settings.smtp_password
                    params["sender_email"]  = settings.smtp_from_email
                
                # Auto-clean Gmail App Passwords (remove spaces from 16-char codes)
                if params.get("smtp_pass") and " " in params["smtp_pass"]:
                    clean_pw = params["smtp_pass"].replace(" ", "")
                    if len(clean_pw) == 16:
                        params["smtp_pass"] = clean_pw

                params["dry_run"] = dry_run
            except Exception as e:
                log(f"! SMTP configuration error: {str(e) or 'Missing credentials'}")
                error_count += 1
                break


        elif block_name == "send_telegram":
            try:
                tg_key = credentials.get("telegram")
                if tg_key:
                    tg_creds = decrypt_credential(tg_key)
                    params["bot_token"] = json.loads(tg_creds)["token"] if isinstance(tg_creds, str) and tg_creds.startswith("{") else tg_creds.get("token")
                else:
                    params["bot_token"] = settings.telegram_bot_token

                if not params.get("bot_token"):
                    raise ValueError("Missing telegram bot token")
                    
                params["dry_run"]   = dry_run
            except Exception as e:
                log(f"! Telegram credentials error: {str(e) or 'Missing configuration'}")
                error_count += 1
                break

        elif block_name == "generate_pdf":
            try:
                smtp_key = credentials.get("smtp")
                if smtp_key:
                    decrypted = decrypt_credential(smtp_key)
                    smtp_creds = json.loads(decrypted) if isinstance(decrypted, str) and decrypted.startswith("{") else decrypted
                    params["smtp_host"]     = smtp_creds.get("host")
                    params["smtp_password"] = smtp_creds["password"]
                else:
                    params["smtp_host"]     = settings.smtp_host
                    params["smtp_password"] = settings.smtp_password

                
                if params.get("smtp_password") and " " in params["smtp_password"]:
                    clean_pw = params["smtp_password"].replace(" ", "")
                    if len(clean_pw) == 16:
                        params["smtp_password"] = clean_pw
                params["dry_run"] = dry_run
            except Exception as e:
                log(f"! Email credentials error: {str(e) or 'Missing configuration'}")
                error_count += 1
                break


        # ── Source blocks get the real file path ──
        if block_name.startswith("read_"):
            params["path"] = file_path

        # ── Load the block function dynamically ──
        try:
            category = get_category(block_name)
            module = importlib.import_module(
                f"blocks.{category}.{block_name}"
            )
            func = getattr(module, "execute") # All blocks MUST have execute()
        except Exception as e:
            log(f"! Could not load block '{block_name}': {e}")
            error_count += 1
            break

        # ── Execute the block ──
        try:
            block_info = BLOCK_REGISTRY[block_name]
            needs_dataframe = block_info.get("input") == "dataframe"

            if needs_dataframe:
                df_count = len(context.get("dataframe")) if context.get("dataframe") is not None else 0
                log(f"Processing {block_name} with {df_count} rows...")
                result = func(context=context.get("dataframe"), **params)
            else:
                log(f"Executing {block_name}...")
                result = func(**params)

            # ── Store result in context ──
            if isinstance(result, pd.DataFrame):
                context["dataframe"] = result
                row_count = len(result)
                log(f"+ {block_name}: {row_count} rows")

                # Track skipped rows after first filter
                if "total_rows" in context:
                    skipped_count = context["total_rows"] - row_count
                if block_name.startswith("read_"):
                    context["total_rows"] = row_count

            elif isinstance(result, list):
                context["last_result"] = result
                sent   = sum(1 for r in result if r.get("status") in ("sent", "would_send"))
                errors = sum(1 for r in result if r.get("status") == "error")
                sent_count  += sent
                error_count += errors

                action_word = "Would send" if dry_run else "Sent"
                log(f"+ {block_name}: {action_word} {sent}, errors {errors}")
                
                # Log actual errors if any
                if errors > 0:
                    for r in result:
                        if r.get("status") == "error":
                            log(f"  ! Error sending to {r.get('to', '?')}: {r.get('error', 'Unknown error')}")

                # Log sample in dry run
                if dry_run:
                    for r in result[:3]:
                        log(f"  → {r.get('to', '?')}: {r.get('message', '')[:80]}")

            else:
                log(f"+ {block_name}: complete")

        except Exception as e:
            log(f"! {block_name} failed: {str(e)}")
            error_count += 1
            break

    # ── Final summary ──
    total = context.get("total_rows", 0)
    log(f"{'-' * 40}")
    log(f"{'[DRY RUN] ' if dry_run else ''}Complete: "
        f"{sent_count} sent, {skipped_count} skipped, {error_count} errors")

    return {
        "success":       error_count == 0,
        "dry_run":       dry_run,
        "total_rows":    total,
        "sent_count":    sent_count,
        "skipped_count": skipped_count,
        "error_count":   error_count,
        "log_lines":     log_lines,
        "sample_actions": context.get("last_result", [])[:5] if dry_run else []
    }
