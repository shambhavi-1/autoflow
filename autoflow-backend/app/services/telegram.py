from __future__ import annotations

import httpx

from app.core.config import settings


class TelegramServiceError(RuntimeError):
    """Raised when a Telegram API request fails."""


def send_text_message(chat_id: str, text: str, bot_token: str | None = None) -> None:
    token = bot_token or settings.telegram_bot_token
    if not token:
        raise TelegramServiceError("Telegram bot token is not configured.")

    endpoint = (
        f"{settings.telegram_api_base_url}/bot"
        f"{token}/sendMessage"
    )
    payload = {
        "chat_id": chat_id,
        "text": text,
    }
    with httpx.Client(timeout=15.0) as client:
        response = client.post(endpoint, json=payload)
        response.raise_for_status()
        data = response.json()
    if not data.get("ok"):
        raise TelegramServiceError(data.get("description", "Telegram API request failed."))
