import sys
import os
from starlette.types import ASGIApp, Scope, Receive, Send

# Add backend folder to sys.path so app imports work
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.main import app


# Fix request path on Vercel serverless
class VercelPathFixMiddleware:
    def __init__(self, asgi_app: ASGIApp):
        self.asgi_app = asgi_app

    async def __call__(self, scope: Scope, receive: Receive, send: Send):
        if scope["type"] == "http":
            headers = dict(scope.get("headers", []))
            # Vercel puts the real request path in the x-matched-path header
            matched_path = headers.get(b"x-matched-path")
            if matched_path:
                decoded = matched_path.decode("utf-8").split("?")[0]
                if decoded and not decoded.startswith("/api/index.py"):
                    scope["path"] = decoded
                    scope["raw_path"] = decoded.encode("utf-8")
        await self.asgi_app(scope, receive, send)


app.add_middleware(VercelPathFixMiddleware)


@app.get("/api/index.py")
def vercel_root():
    return {
        "status": "online",
        "service": "Veterinary Clinic Management System API",
        "docs_url": "/api/v1/docs"
    }
