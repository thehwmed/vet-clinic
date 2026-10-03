import pytest
import time
from fastapi.testclient import TestClient
from jose import jwt
from datetime import datetime, timedelta, timezone

from app.main import app
from app.core.config import settings
from app.core.security import get_password_hash, verify_password, create_access_token
from app.core.rate_limiter import SlidingWindowRateLimiter, rate_limiter
from app.core.sanitizer import sanitize_text

client = TestClient(app)


def test_security_headers_present():
    """تست حضور تمامی هدرهای امنیتی استاندارد OWASP در پاسخ سرور"""
    res = client.get("/")
    assert res.status_code == 200
    
    headers = res.headers
    assert headers.get("x-content-type-options") == "nosniff"
    assert headers.get("x-frame-options") == "DENY"
    assert headers.get("x-xss-protection") == "1; mode=block"
    assert "strict-transport-security" in headers
    assert "content-security-policy" in headers
    assert headers.get("referrer-policy") == "strict-origin-when-cross-origin"


def test_sliding_window_rate_limiter_unit():
    """تست عملکرد واحد موتور الگوریتم پنجره لغزان Rate Limiting"""
    limiter = SlidingWindowRateLimiter()
    key = "test_user_ip"

    # ۳ درخواست اول در پنجره ۱۰ ثانیه‌ای با سقف ۳ مجاز است
    for _ in range(3):
        is_limited, _ = limiter.is_rate_limited(key=key, max_requests=3, window_seconds=10)
        assert is_limited is False

    # درخواست چهارم باید بلاک شود
    is_limited, retry_after = limiter.is_rate_limited(key=key, max_requests=3, window_seconds=10)
    assert is_limited is True
    assert retry_after > 0

    # بررسی قابلیت ریست
    limiter.reset()
    is_limited, _ = limiter.is_rate_limited(key=key, max_requests=3, window_seconds=10)
    assert is_limited is False


def test_rate_limiter_brute_force_block():
    """تست مهار حمله حدس کلمه عبور و دریافت خطای ۴۲۹ Too Many Requests"""
    rate_limiter.reset()
    keys = ["testclient:/api/v1/auth/login", "127.0.0.1:/api/v1/auth/login"]

    # پر کردن ظرفیت سقف مجاز (۴۰ درخواست)
    for k in keys:
        for _ in range(40):
            rate_limiter.is_rate_limited(key=k, max_requests=40, window_seconds=60)

    # درخواست بعدی به اندپوینت لاگین باید خطای ۴۲۹ بدهد
    res = client.post(
        "/api/v1/auth/login",
        json={"email": "nonexistent@vetclinic.com", "password": "WrongPassword123!"}
    )
    assert res.status_code == 429
    data = res.json()
    assert "بیش از حد مجاز" in data["detail"]
    assert "retry-after" in res.headers

    # پاکسازی برای سایر تست‌ها
    rate_limiter.reset()


def test_sql_injection_defense():
    """تست خنثی‌سازی کامل کدهای تزریق SQL در پارامترهای جستجو و لاگین"""
    # لاگین جهت دریافت توکن احراز هویت
    login_res = client.post(
        "/api/v1/auth/login",
        json={"email": "admin@vetclinic.com", "password": "Admin123!"}
    )
    token = login_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # ۱. تزریق SQL در پارامتر جستجوی سراسری
    sqli_payloads = [
        "' OR '1'='1",
        "'; DROP TABLE users; --",
        "1' UNION SELECT 1, 'admin', 'pass' --",
    ]

    for payload in sqli_payloads:
        res = client.get("/api/v1/search/global", params={"q": payload}, headers=headers)
        # باید بدون کرش پایگاه داده یا افشای داده‌های غیرمجاز هندل شود (کد ۲۰۰ با لیست امن یا خالی)
        assert res.status_code == 200
        data = res.json()
        assert isinstance(data["pets"], list)
        assert isinstance(data["owners"], list)

    # ۲. تزریق SQL در ایمیل لاگین (رد شدن توسط ولیدیشن ایمیل Pydantic با ۴۲۲)
    login_sqli_email = client.post(
        "/api/v1/auth/login",
        json={"email": "admin@vetclinic.com' OR '1'='1", "password": "any"}
    )
    assert login_sqli_email.status_code in [401, 422]

    # ۳. تزریق SQL در پسورد لاگین با ایمیل معتبر
    login_sqli_pass = client.post(
        "/api/v1/auth/login",
        json={"email": "admin@vetclinic.com", "password": "' OR '1'='1' --"}
    )
    # حتماً باید ۴۰۱ رد صلاحیت شود و نباید احراز هویت دور زده شود!
    assert login_sqli_pass.status_code == 401


def test_xss_sanitization_defense():
    """تست پاکسازی تگ‌های مخرب اسکریپت در ابزار sanitizer"""
    raw_payload_1 = "<script>alert('XSS Attack')</script>گربه خانگی سفید"
    clean_1 = sanitize_text(raw_payload_1)
    assert "<script>" not in clean_1
    assert "alert" not in clean_1
    assert "گربه خانگی سفید" in clean_1

    raw_payload_2 = "<iframe src='http://malicious-site.com'></iframe>شرح حال بیمار"
    clean_2 = sanitize_text(raw_payload_2)
    assert "<iframe" not in clean_2
    assert "شرح حال بیمار" in clean_2

    raw_payload_3 = "<img src='x' onerror='alert(1)'>سگ نژاد هاسکی"
    clean_3 = sanitize_text(raw_payload_3)
    assert "onerror" not in clean_3


def test_jwt_tampering_and_expiration():
    """تست رد قاطعانه توکن‌های دستکاری‌شده و منقضی‌شده"""
    # ۱. توکن با امضای جعلی
    fake_token = jwt.encode(
        {"sub": "1", "role": "admin", "exp": datetime.now(timezone.utc) + timedelta(hours=1)},
        "WRONG_SECRET_KEY_FORGERY",
        algorithm="HS256"
    )
    res_fake = client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {fake_token}"})
    assert res_fake.status_code == 401

    # ۲. توکن منقضی‌شده
    expired_token = jwt.encode(
        {"sub": "1", "role": "admin", "exp": datetime.now(timezone.utc) - timedelta(hours=1)},
        settings.SECRET_KEY,
        algorithm=settings.ALGORITHM
    )
    res_expired = client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {expired_token}"})
    assert res_expired.status_code == 401

    # ۳. هدر ناقص
    res_malformed = client.get("/api/v1/auth/me", headers={"Authorization": "Bearer not-a-valid-token"})
    assert res_malformed.status_code == 401


def test_password_hashing_security():
    """تست استحکام هش‌های رمز عبور با الگوریتم bcrypt"""
    raw_pass = "MySecretPass#2026"
    hashed = get_password_hash(raw_pass)

    # پسورد به هیچ وجه نباید به صورت Plaintext ذخیره یا قابل خواندن باشد
    assert hashed != raw_pass
    assert hashed.startswith("$2b$")  # پیشوند استاندارد Bcrypt

    # اعتبارسنجی یک‌طرفه
    assert verify_password(raw_pass, hashed) is True
    assert verify_password("WrongPassword123", hashed) is False


def test_no_password_leak_in_api_responses():
    """تست تضمین عدم نشت فیلد hashedPassword در خروجی‌های API"""
    login_res = client.post(
        "/api/v1/auth/login",
        json={"email": "admin@vetclinic.com", "password": "Admin123!"}
    )
    if login_res.status_code == 200:
        data = login_res.json()
        assert "hashed_password" not in data
        assert "password" not in data
        if "user" in data:
            assert "hashed_password" not in data["user"]
            assert "password" not in data["user"]
