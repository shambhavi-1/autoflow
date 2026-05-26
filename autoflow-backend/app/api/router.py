from fastapi import APIRouter

from app.api import admin, automations, chat, credentials, logs

router = APIRouter()
router.include_router(automations.router)
router.include_router(chat.router)
router.include_router(credentials.router)
router.include_router(logs.router)
router.include_router(admin.router)
