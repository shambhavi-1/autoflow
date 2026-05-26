from __future__ import annotations

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.router import router as api_router
from app.auth.routes import router as auth_router
from app.core.config import settings
from app.db.database import init_db
from app.scheduler.setup import scheduler_service


@asynccontextmanager
async def lifespan(_: FastAPI):
    init_db()
    scheduler_service.start()
    scheduler_service.bootstrap_from_database()
    yield
    scheduler_service.shutdown()

from fastapi.responses import JSONResponse
from fastapi import Request
import traceback

app = FastAPI(
    title=settings.app_name,
    version="0.1.0",
    debug=settings.debug,
    lifespan=lifespan,
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["*"],
)

@app.middleware("http")
async def log_requests(request: Request, call_next):
    origin = request.headers.get("origin")
    print(f"DEBUG: Request {request.method} {request.url.path} from {origin}")
    response = await call_next(request)
    return response

app.include_router(auth_router)
app.include_router(api_router)


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    # Log the traceback
    import traceback
    error_trace = traceback.format_exc()
    print(f"CRITICAL ERROR: {str(exc)}\n{error_trace}")
    
    # Return a JSON response with CORS headers
    # (FastAPI middleware usually handles this, but we force it here for safety)
    response = JSONResponse(
        status_code=500,
        content={"detail": "Internal Server Error", "error": str(exc), "traceback": error_trace if settings.debug else None},
    )
    
    # Manually add CORS headers
    origin = request.headers.get("origin")
    if origin in settings.cors_origins:
        response.headers["Access-Control-Allow-Origin"] = origin
        response.headers["Access-Control-Allow-Credentials"] = "true"
        response.headers["Access-Control-Allow-Methods"] = "*"
        response.headers["Access-Control-Allow-Headers"] = "*"
    elif settings.app_env == "development":
        # In dev, if origin is missing or mismatch, fallback to the first allowed one or *
        response.headers["Access-Control-Allow-Origin"] = origin or "*"
        response.headers["Access-Control-Allow-Credentials"] = "true"
        
    return response

import html
import re

@app.post("/main")
async def main_handler(request: Request):
    # Parse the views (pathname) from the POST body to determine which skin to serve
    try:
        body_bytes = await request.body()
        body_str = body_bytes.decode("utf-8", errors="ignore")
        from urllib.parse import parse_qs, unquote_plus
        params = parse_qs(body_str)
        views_raw = params.get("views", [""])[0]
        # views is JSON-stringified pathname e.g. '"/info"'
        import json as _json
        try:
            pathname = _json.loads(views_raw)
        except Exception:
            pathname = views_raw.strip().strip('"').strip("'")
    except Exception:
        pathname = "/"

    # Map route pathname to the <main> class the skin system expects
    if pathname.startswith("/info"):
        target_main_class = "about"
    elif pathname.startswith("/work"):
        target_main_class = "work"
    elif pathname.startswith("/product"):
        target_main_class = "product"
    else:
        target_main_class = "home"

    print(f"DEBUG: /main called for pathname={pathname!r}, target_main_class={target_main_class!r}")

    # Read the local cached rendered-dom.txt
    dom_path = r"d:\college-s\New project\autoflow-frontend\rendered-dom.txt"
    try:
        with open(dom_path, "r", encoding="utf-8", errors="ignore") as f:
            content = f.read()

        nav_match = re.search(r'(<nav.*?</nav>)', content, re.DOTALL)
        skin_match = re.search(r'(<main.*?</main>)', content, re.DOTALL)
        ldr_match = re.search(r'(<div class="ldr".*?</div></div>)', content, re.DOTALL)

        nav = nav_match.group(1) if nav_match else ""
        skin = skin_match.group(1) if skin_match else ""
        loader = ldr_match.group(1) if ldr_match else ""

        # Swap the <main> class to match the requested route
        # Replace class="home" (or whatever the current class is) with the target class
        skin = re.sub(
            r'(<main\s[^>]*\bclass=")[^"]*(")',
            lambda m: m.group(1) + target_main_class + m.group(2),
            skin,
            count=1
        )

        # Clean inline transform properties to prevent DOMMatrix construction syntax errors
        nav = re.sub(r'transform:\s*[^;"]+;?', '', nav)
        skin = re.sub(r'transform:\s*[^;"]+;?', '', skin)
        loader = re.sub(r'transform:\s*[^;"]+;?', '', loader)

        # Map absolute external domains to local relative paths
        for domain in ["https://www.espaciolanube.com/", "https://espaciolanube.com/"]:
            nav = nav.replace(domain, "/")
            skin = skin.replace(domain, "/")
            loader = loader.replace(domain, "/")

        # Clean up /public/ prefix in URLs if any (since Vite serves public files at root)
        nav = nav.replace("/public/", "/")
        skin = skin.replace("/public/", "/")
        loader = loader.replace("/public/", "/")
    except Exception as e:
        print(f"Error reading rendered-dom.txt: {e}")
        nav, skin, loader = "", "", ""

    return JSONResponse(
        content={
            "cookies": [],
            "loader": html.escape(loader),
            "nav": html.escape(nav),
            "skin": html.escape(skin),
            "clean": True
        }
    )

@app.get("/health", tags=["health"])
def health_check() -> dict[str, str]:
    return {"status": "ok"}

