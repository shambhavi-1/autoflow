from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parents[2]
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

from app.db.schemas import validate_automation_params
from app.templates.registry import execute_template


def main() -> int:
    payload_path = Path(sys.argv[1])
    payload = json.loads(payload_path.read_text(encoding="utf-8"))
    params = validate_automation_params(payload["params"])
    result = execute_template(
        params,
        data_path=payload["data_path"],
        log=lambda message: print(message, flush=True),
        sandbox_mode=True,
    )
    print(
        "RESULT:" + json.dumps(
            {
                "sent_count": result.sent_count,
                "skipped_count": result.skipped_count,
                "error_count": result.error_count,
                "summary": result.summary,
                "artifacts": result.artifacts,
            }
        ),
        flush=True,
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
