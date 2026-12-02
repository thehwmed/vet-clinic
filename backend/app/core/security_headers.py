from starlette.middleware.base import BaseHTTPMiddleware, RequestResponseEndpoint
from starlette.requests import Request
from starlette.responses import Response


# Add security headers to responses
class SecurityHeadersMiddleware(BaseHTTPMiddleware):

    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint) -> Response:
        response = await call_next(request)

        # Stop wrong type guessing (MIME Sniffing)
        response.headers["X-Content-Type-Options"] = "nosniff"

        # Stop clickjacking and iframe embedding (Clickjacking)
        response.headers["X-Frame-Options"] = "DENY"

        # Old browser filter against Cross-Site Scripting
        response.headers["X-XSS-Protection"] = "1; mode=block"

        # Force secure HTTPS (HSTS)
        response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"

        # Control the referrer header in cross-origin calls
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"

        # Content Security Policy to block bad scripts
        response.headers["Content-Security-Policy"] = (
            "default-src 'self' http: https: data: blob: 'unsafe-inline' 'unsafe-eval'; "
            "frame-ancestors 'none';"
        )

        return response
