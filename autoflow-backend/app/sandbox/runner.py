from __future__ import annotations

import json
import os
import subprocess
import sys
from dataclasses import dataclass
from pathlib import Path
from tempfile import NamedTemporaryFile

from app.db.schemas import AutomationParams, validate_automation_params
from app.templates.registry import get_mock_data_path

ROOT_DIR = Path(__file__).resolve().parents[2]
WORKER_PATH = Path(__file__).with_name("worker.py")


@dataclass
class SandboxResult:
    passed: bool
    message: str
    stdout: str = ""
    stderr: str = ""
    summary: dict | None = None


def sandbox_test(params: AutomationParams | dict, template_name: str | None = None) -> SandboxResult:
    from app.db.schemas import Recipe
    
    if isinstance(params, Recipe) or (isinstance(params, dict) and "steps" in params):
        validated = params
    else:
        validated = params if hasattr(params, "template") else validate_automation_params(params)
    
    data_path = getattr(validated, "sheet_path", None) if not isinstance(validated, dict) else validated.get("sheet_path")
    if not data_path or not os.path.exists(data_path):
        data_path = str(get_mock_data_path(template_name or "low_stock_alert"))
        
    payload = {
        "params": validated.model_dump(),
        "data_path": data_path,
    }

    with NamedTemporaryFile("w", suffix=".json", delete=False, encoding="utf-8") as handle:
        json.dump(payload, handle)
        temp_path = handle.name

    try:
        env = os.environ.copy()
        env["SANDBOX_MODE"] = "true"
        env["PYTHONUTF8"] = "1"
        env["PYTHONPATH"] = str(ROOT_DIR) + os.pathsep + env.get("PYTHONPATH", "")
        result = subprocess.run(
            [sys.executable, str(WORKER_PATH), temp_path],
            capture_output=True,
            encoding="utf-8",
            timeout=10,
            cwd=ROOT_DIR,
            env=env,
        )
        summary = _parse_summary(result.stdout)
        if result.returncode == 0:
            return SandboxResult(
                passed=True,
                message="Sandbox passed.",
                stdout=result.stdout,
                stderr=result.stderr,
                summary=summary,
            )
        message = result.stderr.strip() or result.stdout.strip() or "Sandbox failed."
        return SandboxResult(
            passed=False,
            message=message[:500],
            stdout=result.stdout,
            stderr=result.stderr,
            summary=summary,
        )
    except subprocess.TimeoutExpired:
        return SandboxResult(passed=False, message="Script timed out in sandbox.")
    finally:
        Path(temp_path).unlink(missing_ok=True)


def _parse_summary(stdout: str) -> dict | None:
    for line in reversed(stdout.splitlines()):
        if line.startswith("RESULT:"):
            return json.loads(line.replace("RESULT:", "", 1))
    return None
