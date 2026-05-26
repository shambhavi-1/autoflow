from app.db.models import File
from app.llm.prompts import get_system_prompt
from app.llm.client import call_llm, StructuredLLMClient
from app.llm.recipe_parser import extract_recipe
from app.db.schemas import Recipe

async def get_next_turn_stream(
    messages: list,
    user_id: str,
    file_metadata: dict | None = None
):
    """
    Asynchronous generator that streams LLM response chunks.
    Also handles system prompt injection for file context.
    """
    client = StructuredLLMClient()
    async for chunk in client.stream_chat_completion(messages, file_metadata=file_metadata):
        yield chunk



async def get_next_turn(
    messages: list,
    user_id: str,
    file_id: str = None,
    db = None
) -> dict:

    # Build file context if file was uploaded
    file_context = ""
    if file_id and db:
        file_record = db.query(File).filter(File.id == file_id).first()
        if file_record:
            import json
            columns  = json.loads(file_record.columns)
            samples  = json.loads(file_record.sample_rows)

            file_context = f"""
UPLOADED FILE: {file_record.filename}
Total rows: {file_record.row_count}
Column names: {', '.join(columns)}

Sample data (first 3 rows):
"""
            for i, row in enumerate(samples[:3], 1):
                file_context += f"Row {i}: {row}\n"

            file_context += """
USE THESE EXACT COLUMN NAMES in your recipe JSON.
Do NOT ask the user what columns exist — you can see them above.
"""

    # Build messages with system prompt
    full_messages = [
        {"role": "system", "content": get_system_prompt(file_context)}
    ] + messages

    reply = await call_llm(full_messages, temperature=0.2)

    # Check if ready to build
    if reply.strip().startswith("READY:"):
        return await handle_ready(reply, messages)
    
    return {
        "type": "message",
        "content": reply
    }


async def handle_ready(reply: str, messages: list) -> dict:
    from app.llm.recipe_parser import extract_recipe

    recipe_dict, error = extract_recipe(reply)

    if error:
        # Retry once
        retry_messages = messages + [{
            "role": "user",
            "content": f"The JSON had an error: {error}. Output READY: with corrected JSON."
        }]
        retry_reply = await call_llm(
            [{"role": "system", "content": get_system_prompt()}] + retry_messages,
            temperature=0.1
        )
        if retry_reply.startswith("READY:"):
            recipe_dict, error = extract_recipe(retry_reply)
            if error:
                return {
                    "type": "message",
                    "content": "I had trouble formatting the details. Could you describe the automation again?"
                }
        else:
            return {"type": "message", "content": retry_reply}

    # Validate with Pydantic
    try:
        recipe = Recipe(**recipe_dict)
        return {
            "type": "ready_for_dry_run",
            "recipe": recipe.dict()
        }
    except Exception as e:
        return {
            "type": "message",
            "content": f"I made a small error in the setup. Let me fix it — {str(e)[:120]}"
        }
