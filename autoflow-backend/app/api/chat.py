from __future__ import annotations

import json
import re
import asyncio
import logging
from datetime import UTC, datetime
from uuid import uuid4
import pandas as pd

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, ValidationError
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_db_session
from app.core.config import settings
from app.db.database import SessionLocal
from app.db.models import Conversation, Job, User, File as DBFile
from app.db.schemas import validate_automation_params
from app.llm.client import StructuredLLMClient
from app.sandbox.runner import sandbox_test
from app.scheduler.setup import scheduler_service
from app.templates.registry import get_template_definition

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/chat", tags=["chat"])

MAX_UPLOAD_SIZE_BYTES = 5 * 1024 * 1024

class ChatResponse(BaseModel):
    conversation_id: str
    message: str
    status: str  # chatting, ready, deployed
    recipe: dict | None = None
    automation: dict | None = None

from app.llm.prompts import get_system_prompt

# ─── Conversation management ────────────────────────────────────────────────

def _get_or_create_conversation(db: Session, conversation_id: str | None, user_id: str) -> Conversation:
    if conversation_id:
        conv = db.query(Conversation).filter(Conversation.id == conversation_id, Conversation.user_id == user_id).first()
        if conv:
            return conv

    conv = Conversation(
        user_id=user_id,
        messages=[{"role": "system", "content": get_system_prompt()}],
        file_path=None,
    )
    db.add(conv)
    db.commit()
    db.refresh(conv)
    return conv


@router.get("/history")
async def get_chat_history(
    db: Session = Depends(get_db_session),
    current_user: User = Depends(get_current_user),
) -> list[dict]:
    """List all past conversations for the user."""
    convs = db.query(Conversation).filter(Conversation.user_id == current_user.id).order_by(Conversation.updated_at.desc()).all()
    return [
        {
            "id": c.id,
            "updated_at": c.updated_at.isoformat(),
            "preview": next((m["content"] for m in reversed(c.messages) if m["role"] == "user"), "New chat"),
        }
        for c in convs
    ]


@router.get("/{conversation_id}")
async def get_conversation(
    conversation_id: str,
    db: Session = Depends(get_db_session),
    current_user: User = Depends(get_current_user),
) -> dict:
    """Get the full message history of a specific conversation."""
    conv = db.query(Conversation).filter(Conversation.id == conversation_id, Conversation.user_id == current_user.id).first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found.")
    return {
        "id": conv.id,
        "messages": conv.messages,
        "file_path": conv.file_path,
    }


@router.post("/{conversation_id}/undo", response_model=ChatResponse)
async def undo_last_message(
    conversation_id: str,
    db: Session = Depends(get_db_session),
    current_user: User = Depends(get_current_user),
) -> ChatResponse:
    """Remove the last user message and assistant response."""
    conv = db.query(Conversation).filter(Conversation.id == conversation_id, Conversation.user_id == current_user.id).first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found.")

    messages = list(conv.messages)
    # Remove messages until we find the last user message
    while messages and messages[-1]["role"] != "user":
        messages.pop()
    
    if messages and messages[-1]["role"] == "user":
        messages.pop()

    conv.messages = messages
    db.commit()

    last_reply = "Message undone. What would you like to do instead?"
    if messages and messages[-1]["role"] == "assistant":
        last_reply = messages[-1]["content"]

    return ChatResponse(
        conversation_id=conversation_id,
        message=last_reply,
        status="chatting",
    )


@router.post("", response_model=ChatResponse)
async def chat(
    message: str = Form(...),
    conversation_id: str | None = Form(None),
    file: UploadFile | None = File(None),
    google_sheets_url: str | None = Form(None),
    recipient_email: str | None = Form(None),
    db: Session = Depends(get_db_session),
    current_user: User = Depends(get_current_user),
) -> ChatResponse:
    conv = _get_or_create_conversation(db, conversation_id, current_user.id)
    messages = list(conv.messages)

    # Handle file upload
    file_id = None
    if file is not None:
        file_path, metadata, file_id = await _save_upload(db, current_user.id, file)
        conv.file_path = file_path
        conv.file_metadata = metadata
        
        messages.append({
            "role": "user",
            "content": f"{message}\n\n[User uploaded file: {file.filename}]",
        })
    elif google_sheets_url:
        conv.file_path = google_sheets_url
        messages.append({
            "role": "user",
            "content": f"{message}\n\n[User provided Google Sheets URL: {google_sheets_url}]",
        })
    else:
        messages.append({"role": "user", "content": message})

    # Use the new conversation handler
    from app.llm.conversation import get_next_turn
    
    # Check if we should use the stub or real LLM
    _llm_key_valid = (
        settings.llm_provider != "stub"
        and settings.groq_api_key not in (None, "", "YOUR_GROQ_API_KEY_HERE")
    )
    
    if not _llm_key_valid:
        reply = _stub_chat_reply(messages, {"file_path": conv.file_path, "file_metadata": conv.file_metadata})
        turn_result = {"type": "message", "content": reply}
    else:
        turn_result = await get_next_turn(
            messages=messages,
            user_id=current_user.id,
            file_id=file_id,
            db=db
        )

    if turn_result["type"] == "message":
        reply = turn_result["content"]
        messages.append({"role": "assistant", "content": reply})
        conv.messages = messages
        db.commit()
        
        return ChatResponse(
            conversation_id=conv.id,
            message=reply,
            status="chatting",
        )
    
    # If we are here, it's ready_for_dry_run
    recipe_json = turn_result["recipe"]
    messages.append({"role": "assistant", "content": "READY: " + json.dumps(recipe_json)})
    conv.messages = messages
    db.commit()

    validated = validate_automation_params(recipe_json)
    auto_name = recipe_json.get("name") or "automation"
    display_message = f"I've prepared your **{auto_name.replace('_', ' ').title()}** automation. Review the details below and click Deploy when you're ready!"

    return ChatResponse(
        conversation_id=conv.id,
        message=display_message,
        status="ready",
        recipe=validated.model_dump() if hasattr(validated, "model_dump") else validated,
    )

@router.post("/stream")
async def stream_chat(
    message: str = Form(...),
    conversation_id: str | None = Form(None),
    file: UploadFile | None = File(None),
    google_sheets_url: str | None = Form(None),
    recipient_email: str | None = Form(None),
    db: Session = Depends(get_db_session),
    current_user: User = Depends(get_current_user),
):
    print(f"DEBUG: stream_chat request received. conv_id={conversation_id}, file={file.filename if file else 'None'}")
    conv = _get_or_create_conversation(db, conversation_id, current_user.id)
    messages = list(conv.messages)
    
    # Handle file upload
    file_id = None
    if file is not None:
        file_path, metadata, file_id = await _save_upload(db, current_user.id, file)
        conv.file_path = file_path
        conv.file_metadata = metadata
        messages.append({"role": "user", "content": f"{message}\n\n[User uploaded file: {file.filename}]"})
    elif google_sheets_url:
        conv.file_path = google_sheets_url
        messages.append({"role": "user", "content": f"{message}\n\n[User provided Google Sheets URL: {google_sheets_url}]"})
    else:
        messages.append({"role": "user", "content": message})
    
    # Save user message immediately
    conv.messages = messages
    db.commit()
    db.refresh(conv)

    async def event_generator(conv_id: str, f_id: str | None):
        from app.llm.conversation import get_next_turn_stream
        full_response = ""
        file_metadata = None
        
        yield f"data: {json.dumps({'conversation_id': conv_id, 'status': 'chatting'})}\n\n"
        
        if f_id:
            with SessionLocal() as meta_db:
                file_rec = meta_db.query(DBFile).filter(DBFile.id == f_id).first()
                if file_rec:
                    file_metadata = {
                        "filename": file_rec.filename,
                        "row_count": file_rec.row_count,
                        "columns": json.loads(file_rec.columns),
                        "sample_rows": json.loads(file_rec.sample_rows)
                    }
                    yield f"data: {json.dumps({'status': 'analyzed', 'metadata': {'columns': file_metadata['columns']}})}\n\n"
        
        logger.info(f"Generating response for conversation {conv_id}. Provider: {settings.llm_provider}")
        
        if settings.llm_provider == "stub":
            reply = _stub_chat_reply(messages, {"file_path": conv.file_path, "file_metadata": file_metadata})
            # Split by READY: to show the preamble
            preamble = reply.split("READY:")[0].strip()
            if preamble:
                for word in preamble.split():
                    yield f"data: {json.dumps({'chunk': word + ' '})}\n\n"
                    await asyncio.sleep(0.05)
            else:
                # If no preamble, give a generic one so it's not blank
                yield f"data: {json.dumps({'chunk': 'System prepared. '})}\n\n"
            full_response = reply
        else:
            try:
                stop_streaming = False
                async for chunk in get_next_turn_stream(messages, current_user.id, file_metadata=file_metadata):
                    full_response += chunk
                    if not stop_streaming:
                        if "READY:" in full_response:
                            # Send only the part before READY:
                            pre_ready = chunk.split("READY:")[0]
                            if pre_ready:
                                yield f"data: {json.dumps({'chunk': pre_ready})}\n\n"
                            stop_streaming = True
                        else:
                            yield f"data: {json.dumps({'chunk': chunk})}\n\n"
            except Exception as e:
                logger.error(f"Stream error: {e}")
                err_msg = f"\n\n[Error]: Connection to AI failed. {str(e)}"
                yield f"data: {json.dumps({'chunk': err_msg})}\n\n"
                full_response += err_msg



        
        # Save complete assistant message safely
        with SessionLocal() as stream_db:
            stream_conv = stream_db.query(Conversation).filter(Conversation.id == conv_id).first()
            if stream_conv:
                updated_messages = list(stream_conv.messages)
                updated_messages.append({"role": "assistant", "content": full_response})
                stream_conv.messages = updated_messages
                stream_db.commit()
        
        # Check for READY or any JSON that looks like a recipe
        # Improved regex to find JSON even if there is text between READY: and {
        ready_match = re.search(r"READY:.*?(\{.*\})", full_response, re.DOTALL)
        recipe_str = None
        if ready_match:
            recipe_str = ready_match.group(1)
        else:
            # Fallback: look for a JSON object containing "steps" and "schedule"
            json_match = re.search(r"(\{[\s\S]*?\"steps\"[\s\S]*?\"schedule\"[\s\S]*?\})", full_response)
            if json_match:
                recipe_str = json_match.group(1)


        if recipe_str:
            try:
                recipe_json = json.loads(recipe_str)
                
                # Inject conversation metadata
                with SessionLocal() as stream_db:
                    stream_conv = stream_db.query(Conversation).filter(Conversation.id == conv_id).first()
                    if stream_conv and stream_conv.file_path:
                        recipe_json["sheet_path"] = stream_conv.file_path
                
                if recipient_email and "recipient_email" not in recipe_json:
                    recipe_json["recipient_email"] = recipient_email
                
                # Final validation check before sending to UI
                try:
                    validated = validate_automation_params(recipe_json)
                    recipe_json = validated.model_dump()
                except Exception:
                    pass

                yield f"data: {json.dumps({'status': 'ready', 'recipe': recipe_json})}\n\n"
            except Exception:
                pass
        
        yield "data: [DONE]\n\n"

    return StreamingResponse(event_generator(conv.id, file_id), media_type="text/event-stream")


@router.post("/deploy", response_model=ChatResponse)
async def deploy_from_chat(
    conversation_id: str = Form(...),
    recipe_json: str = Form(...),
    db: Session = Depends(get_db_session),
    current_user: User = Depends(get_current_user),
) -> ChatResponse:
    print(f"DEBUG: Deploying recipe for conversation {conversation_id}")
    conv = db.query(Conversation).filter(Conversation.id == conversation_id, Conversation.user_id == current_user.id).first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found.")

    try:
        import logging
        logger = logging.getLogger("autoflow")
        logger.info(f"Deploying recipe for conversation {conversation_id}")
        
        recipe = json.loads(recipe_json)
        logger.info(f"Parsed recipe JSON: {recipe}")
        
        # Inject current conversation state into the recipe to be safe
        if conv.file_path:
            recipe["sheet_path"] = conv.file_path
            logger.info(f"Injected sheet_path: {conv.file_path}")
        
        validated = validate_automation_params(recipe)
        logger.info(f"Validated params: {validated}")
    except (json.JSONDecodeError, ValidationError, ValueError) as exc:
        logger.warning(f"Validation failed: {exc}")
        raise HTTPException(status_code=422, detail=str(exc))
    except Exception as exc:
        logger.error(f"Unexpected error during validation: {exc}", exc_info=True)
        raise


    sandbox_result = sandbox_test(validated, getattr(validated, "template", None))
    if not sandbox_result.passed:
        logger.warning(f"Sandbox test failed for recipe: {sandbox_result.message}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Automation validation failed: {sandbox_result.message}"
        )

    # Determine job name and template type
    if hasattr(validated, "template"):
        definition = get_template_definition(validated.template)
        display_name = definition.display_name
        template_name = validated.template
    else:
        display_name = validated.name
        template_name = "dynamic_recipe" # Reserved keyword or just a label

    data_source_path = conv.file_path or ""
    data_source_type = "google_sheets" if data_source_path.startswith("http") else "csv"

    job = Job(
        user_id=current_user.id,
        name=recipe.get("name") or _build_job_name(display_name, conv.messages),
        sentence=_extract_user_intent(conv.messages),
        template=template_name,
        parameters_json=validated.model_dump() if hasattr(validated, "model_dump") else validated,
        status="active",
        data_source_type=data_source_type,
        data_source_path=data_source_path,
        cron_expression=scheduler_service.to_cron_expression(validated.schedule.model_dump() if hasattr(validated.schedule, "model_dump") else validated.schedule),
        scheduler_job_id=str(uuid4()),
    )
    db.add(job)
    db.commit()
    db.refresh(job)
    
    # Link to conversation and close it
    conv.status = "completed"
    conv.automation_id = job.id
    db.commit()
    
    scheduler_service.add_or_update_job(job)

    return ChatResponse(
        conversation_id=conversation_id,
        message=f"Your **{display_name}** automation is now live!",
        status="deployed",
        automation={"id": job.id, "name": job.name},
    )


def _stub_chat_reply(messages: list[dict], conv: dict) -> str:
    """Provide a deterministic reply when no real LLM is configured."""
    user_messages = [m for m in messages if m["role"] == "user"]
    turn = len(user_messages)
    last_msg = user_messages[-1]["content"].lower() if user_messages else ""

    has_file = conv.get("file_path") is not None
    metadata = conv.get("file_metadata") or {}
    columns = metadata.get("columns", [])
    
    # Heuristic for intelligent column matching
    quantity_col = next((c for c in columns if any(k in c.lower() for k in ["qty", "quant", "stock", "count"])), "quantity")

    # Turn 1: Greet and identify intent
    if turn == 1:
        if "remind" in last_msg or "overdue" in last_msg:
            if has_file:
                col_info = f" with columns like **{', '.join(columns[:3])}**" if columns else ""
                return (
                    f"Got it! You want to send overdue reminders. I can see you've uploaded a data file{col_info}.\n\n"
                    "Which column should I check for the **due date**? (e.g. \"due_date\" or \"payment_date\")"
                )
            return (
                "I'd love to help you set up overdue payment reminders!\n\n"
                "First, could you **upload a CSV file** with your customer data? "
                "It should have columns like: `name`, `amount`, `due_date`, and `telegram_chat_id` or `email`."
            )
        if "stock" in last_msg or "inventory" in last_msg:
            if has_file:
                col_info = f" (found **{quantity_col}** in your file)" if columns else ""
                return (
                    f"Great, a low stock alert! I see you've uploaded your inventory data{col_info}.\n\n"
                    "I need a couple more details:\n"
                    "1. Below what number should I alert you? (default: 10)\n"
                    "2. What email should receive the alert?"
                )
            return (
                "I can help you set up low stock alerts!\n\n"
                "Please **upload a CSV file** with your inventory data. "
                "It should have a quantity column so I know what to monitor."
            )
        if "report" in last_msg or "summary" in last_msg:
            if has_file:
                return (
                    "A weekly report — great choice! I see you've uploaded your data.\n\n"
                    "Just need a few things:\n"
                    "1. What should the report title be? (default: \"Weekly Sales Report\")\n"
                    "2. What email should receive the PDF report?"
                )
            return (
                "I can set up a weekly PDF report for you!\n\n"
                "Please **upload a CSV file** with the data you want summarized in the report."
            )
        if "attendance" in last_msg:
            if has_file:
                return (
                    "I can definitely set up an attendance monitoring system for you!\n\n"
                    "I see your file has columns like **" + ", ".join(columns[:3]) + "**. \n"
                    "Which column contains the **attendance percentage**? (e.g. \"percentage\" or \"attendance_pct\")"
                )
            return (
                "I'd love to help you build an attendance alert system!\n\n"
                "Please **upload a CSV file** with your student data. "
                "The file should include student names, attendance percentages, and parent emails."
            )
        return (
            "Hi! I'm AutoFlow, your automation assistant. I can help you set up:\n\n"
            "📬 **Overdue Reminders** — Notify customers via Telegram or email\n"
            "📦 **Low Stock Alerts** — Get emailed when inventory is low\n"
            "📊 **Weekly Reports** — Auto-generate PDF reports from your data\n\n"
            "What would you like to automate today?"
        )


    # Turn 2+: Generate READY based on context
    if has_file:
        conversation_text = " ".join(m["content"].lower() for m in user_messages)
        if "remind" in conversation_text or "overdue" in conversation_text:
            return (
                "Everything looks good! I've set up your automated reminders.\n\n"
                'READY: {"name": "Overdue Reminders", "steps": ['
                '{"block": "read_csv", "params": {}}, '
                '{"block": "filter_by_days_overdue", "params": {"days": 7}}, '
                '{"block": "send_email", "params": {"to": "customer_email", "message": "Your payment is overdue."}}'
                '], "schedule": {"type": "cron", "hour": 9, "minute": 0}}'
            )
        if "stock" in conversation_text or "inventory" in conversation_text:
            email = _find_email_in_messages(user_messages) or "ops@example.com"
            return (
                f"I've analyzed your file and found the **{quantity_col}** column. Here's your setup:\n\n"
                f'READY: {{"name": "Low Stock Alert", "steps": ['
                f'{{"block": "read_csv", "params": {{}}}}, '
                f'{{"block": "filter_by_value_below", "params": {{"column": "{quantity_col}", "threshold": 10}}}}, '
                f'{{"block": "send_email", "params": {{"to": "{email}"}}}}'
                f'], "schedule": {{"type": "cron", "hour": 9, "minute": 0}}}}'
            )
        if "attendance" in conversation_text:
            return (
                "Understood. I've configured the attendance alert system to monitor your student data. "
                "It will send an email to parents every Friday at 4:50 PM if attendance is below 75%.\n\n"
                'READY: {"name": "Attendance Alert System", "steps": ['
                '{"block": "read_csv", "params": {}}, '
                '{"block": "filter_by_value_below", "params": {"column": "attendance_pct", "threshold": 75}}, '
                '{"block": "send_email", "params": {"to": "parent_email", "subject": "Urgent: Student Attendance Alert"}}'
                '], "schedule": {"type": "cron", "day_of_week": "fri", "hour": 16, "minute": 50}}'
            )
        if "report" in conversation_text:

            email = _find_email_in_messages(user_messages) or "reports@example.com"
            return (
                "Here's your weekly report automation:\n\n"
                f'READY: {{"name": "Weekly Sales Report", "steps": ['
                f'{{"block": "read_csv", "params": {{}}}}, '
                f'{{"block": "generate_pdf", "params": {{"to": "{email}"}}}}'
                f'], "schedule": {{"type": "cron", "day_of_week": "fri", "hour": 18, "minute": 0}}}}'
            )

    if not has_file:
        return "I still need your data file to proceed. Please **upload a CSV** or provide a **Google Sheets URL**."

    return "Could you tell me more about what you'd like to automate? I can help with reminders, stock alerts, or reports."


def _find_email_in_messages(messages: list[dict]) -> str | None:
    import re as re_mod
    for msg in reversed(messages):
        match = re_mod.search(r"[\w.+-]+@[\w-]+\.[\w.]+", msg["content"])
        if match:
            return match.group(0)
    return None


def _build_job_name(template_name: str, messages: list[dict]) -> str:
    user_msgs = [m["content"] for m in messages if m["role"] == "user"]
    first_msg = user_msgs[0] if user_msgs else ""
    # Strip file upload annotations
    clean = re.sub(r"\[User (?:uploaded file|provided Google Sheets URL):.*?\]", "", first_msg).strip()
    if len(clean) <= 48:
        return clean or template_name
    return f"{template_name}: {clean[:45].strip()}..."


def _extract_user_intent(messages: list[dict]) -> str:
    user_msgs = [m["content"] for m in messages if m["role"] == "user"]
    first_msg = user_msgs[0] if user_msgs else ""
    return re.sub(r"\[User (?:uploaded file|provided Google Sheets URL):.*?\]", "", first_msg).strip()


async def _save_upload(db: Session, user_id: str, upload_file: UploadFile) -> tuple[str, dict, str]:
    file_bytes = await upload_file.read()
    if len(file_bytes) > MAX_UPLOAD_SIZE_BYTES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File too large. Maximum 5MB.",
        )
    if not upload_file.filename or not upload_file.filename.lower().endswith(".csv"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please upload a CSV file.",
        )
    settings.ensure_directories()
    user_upload_dir = settings.uploads_dir / user_id
    user_upload_dir.mkdir(parents=True, exist_ok=True)
    filename = f"{uuid4()}-{upload_file.filename}"
    target_path = user_upload_dir / filename
    target_path.write_bytes(file_bytes)
    
    # Extract metadata using pandas
    import json
    from app.db.models import File as FileModel
    try:
        df = pd.read_csv(target_path)
        metadata = {
            "filename": upload_file.filename,
            "row_count": len(df),
            "columns": list(df.columns),
            "sample_rows": df.head(3).to_dict(orient="records")
        }
        
        # Create File record
        file_rec = FileModel(
            user_id=user_id,
            filename=upload_file.filename,
            file_path=str(target_path.resolve()),
            row_count=len(df),
            columns=json.dumps(list(df.columns)),
            sample_rows=json.dumps(df.head(3).to_dict(orient="records"))
        )
        db.add(file_rec)
        db.commit()
        db.refresh(file_rec)
        file_id = file_rec.id
        
    except Exception as exc:
        metadata = {"error": f"Could not parse CSV: {exc}"}
        file_id = ""
        
    return str(target_path.resolve()), metadata, file_id

