from starlette.middleware.base import BaseHTTPMiddleware, RequestResponseEndpoint
from starlette.requests import Request
from starlette.responses import Response


# اضافه کردن هدرهای امنیتی به پاسخ‌ها
class SecurityHeadersMiddleware(BaseHTTPMiddleware):

    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint) -> Response:
        response = await call_next(request)

        # جلوگیری از شناسایی اشتباه نوع داده (MIME Sniffing)
        response.headers["X-Content-Type-Options"] = "nosniff"

        # جلوگیری از حملات جعل کلیک و قاب‌بندی در iframe (Clickjacking)
        response.headers["X-Frame-Options"] = "DENY"

        # فیلتر قدیمی مرورگرها برای مقابله با Cross-Site Scripting
        response.headers["X-XSS-Protection"] = "1; mode=block"

        # الزام به برقراری ارتباط امن HTTPS (HSTS)
        response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"

        # کنترل ارسال هدر ارجاع‌دهنده در ارتباطات بین‌دامنه‌ای
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"

        # سیاست امنیت محتوا جهت مهار اسکریپت‌های غیرمجاز
        response.headers["Content-Security-Policy"] = (
            "default-src 'self' http: https: data: blob: 'unsafe-inline' 'unsafe-eval'; "
            "frame-ancestors 'none';"
        )

        return response
