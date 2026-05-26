from __future__ import annotations

import json
from functools import wraps
from typing import Any, Callable

from fastapi import Request
from sqlalchemy.orm import Session

from app.db.models import AdminAuditLog, Template, User, Job, ExecutionLog


async def get_snapshot(db: Session, resource_type: str, resource_id: str) -> dict[str, Any] | None:
    if not resource_id:
        return None
    
    model_map = {
        "user": User,
        "automation": Job,
        "template": Template,
        "log": ExecutionLog,
    }
    
    model = model_map.get(resource_type)
    if not model:
        return None
        
    obj = db.get(model, resource_id)
    if not obj:
        return None
        
    # Simple serialization for snapshot
    data = {}
    for column in obj.__table__.columns:
        val = getattr(obj, column.name)
        if hasattr(val, "isoformat"):
            val = val.isoformat()
        data[column.name] = val
    return data


def audit(action_type: str, resource_type: str):
    def decorator(func: Callable):
        @wraps(func)
        async def wrapper(*args, **kwargs):
            request: Request = kwargs.get("request")
            db: Session = kwargs.get("db")
            
            if not request or not db:
                # Fallback if dependencies aren't passed correctly to wrapper
                return await func(*args, **kwargs)
                
            admin: User = request.state.user
            admin_id = admin.id
            
            resource_id = kwargs.get("user_id") or kwargs.get("job_id") or kwargs.get("template_id")
            
            before = await get_snapshot(db, resource_type, resource_id)
            
            result = await func(*args, **kwargs)
            
            # If the function returns a model or a response, we might need to refresh resource_id
            # for "create" actions
            after_resource_id = resource_id
            if action_type in ["ADD_TEMPLATE", "POST_BROADCAST"]:
                # Try to extract ID from result if it's a model
                if hasattr(result, "id"):
                    after_resource_id = result.id
            
            after = await get_snapshot(db, resource_type, after_resource_id)
            
            audit_entry = AdminAuditLog(
                admin_user_id=admin_id,
                action_type=action_type,
                resource_type=resource_type,
                resource_id=after_resource_id,
                before_snapshot=before,
                after_snapshot=after,
                ip_address=request.client.host if request.client else "unknown",
                user_agent=request.headers.get("user-agent", ""),
                notes=kwargs.get("reason") or kwargs.get("notes"),
            )
            db.add(audit_entry)
            db.commit()
            
            return result
            
        return wrapper
    return decorator
