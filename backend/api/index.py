import sys
import os
from starlette.types import ASGIApp, Scope, Receive, Send

# اضافه کردن مسیر روت بک‌اند به sys.path جهت ایمپورت پکیج app
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.main import app


# میدل‌ویر اصلاح مسیر در محیط سرورلس ورسل
class VercelPathFixMiddleware:
    def __init__(self, asgi_app: ASGIApp):
        self.asgi_app = asgi_app

    async def __call__(self, scope: Scope, receive: Receive, send: Send):
        if scope["type"] == "http":
            headers = dict(scope.get("headers", []))
            # ورسل مسیر اصلی درخواست را در هدر x-matched-path قرار می‌دهد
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
