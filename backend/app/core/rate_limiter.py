import time
from typing import Dict, List, Tuple
from threading import Lock
from fastapi import Request, HTTPException, status


# Limit requests per IP to stop floods and brute-force
class SlidingWindowRateLimiter:
    def __init__(self):
        # Shape: key -> list of epoch timestamps
        self._history: Dict[str, List[float]] = {}
        self._lock = Lock()

    def is_rate_limited(
        self,
        key: str,
        max_requests: int,
        window_seconds: int
    ) -> Tuple[bool, int]:
        # Check if the request count passed the limit in the window
        now = time.time()
        with self._lock:
            if key not in self._history:
                self._history[key] = []

            # Drop old entries outside the time window
            cutoff = now - window_seconds
            self._history[key] = [t for t in self._history[key] if t > cutoff]

            if len(self._history[key]) >= max_requests:
                earliest = self._history[key][0]
                retry_after = max(1, int(earliest + window_seconds - now))
                return True, retry_after

            # Log a new request
            self._history[key].append(now)
            return False, 0

    def reset(self):
        # Clear history (for tests)
        with self._lock:
            self._history.clear()


# Global single limiter object
rate_limiter = SlidingWindowRateLimiter()


def rate_limit_dependency(max_requests: int = 10, window_seconds: int = 60):
    # Rate limit a route as a Dependency
    async def dependency(request: Request):
        # Get the client IP
        client_ip = request.client.host if request.client else "127.0.0.1"
        endpoint = request.url.path
        key = f"{client_ip}:{endpoint}"

        limited, retry_after = rate_limiter.is_rate_limited(
            key=key,
            max_requests=max_requests,
            window_seconds=window_seconds
        )

        if limited:
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail=f"تعداد درخواست‌های ارسالی بیش از حد مجاز است. لطفاً پس از {retry_after} ثانیه مجدداً تلاش نمایید.",
                headers={"Retry-After": str(retry_after)}
            )

    return dependency
