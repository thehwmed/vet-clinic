import time
from typing import Dict, List, Tuple
from threading import Lock
from fastapi import Request, HTTPException, status


# کلاس کنترل تعداد درخواست‌ها بر اساس آی‌پی برای جلوگیری از درخواست‌های رگباری (بروت‌فورس)
class SlidingWindowRateLimiter:
    def __init__(self):
        # ساختار: key -> List of epoch timestamps
        self._history: Dict[str, List[float]] = {}
        self._lock = Lock()

    def is_rate_limited(
        self,
        key: str,
        max_requests: int,
        window_seconds: int
    ) -> Tuple[bool, int]:
        # بررسی اینکه آیا تعداد درخواست در بازه زمانی تعیین‌شده رد شده یا نه
        now = time.time()
        with self._lock:
            if key not in self._history:
                self._history[key] = []

            # حذف رکوردهای منقضی‌شده خارج از پنجره زمانی
            cutoff = now - window_seconds
            self._history[key] = [t for t in self._history[key] if t > cutoff]

            if len(self._history[key]) >= max_requests:
                earliest = self._history[key][0]
                retry_after = max(1, int(earliest + window_seconds - now))
                return True, retry_after

            # ثبت درخواست جدید
            self._history[key].append(now)
            return False, 0

    def reset(self):
        # پاک کردن تاریخچه‌ها (برای تست)
        with self._lock:
            self._history.clear()


# نمونه یکتای سراسری محدودکننده نرخ
rate_limiter = SlidingWindowRateLimiter()


def rate_limit_dependency(max_requests: int = 10, window_seconds: int = 60):
    # تابعی برای کنترل ریت‌لیمیت روی روت‌ها به عنوان پیش‌نیاز (Dependency)
    async def dependency(request: Request):
        # استخراج آدرس آی‌پی کلاینت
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
