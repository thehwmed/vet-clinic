import re
import html


# الگوهای شناسایی تگ‌های خطرناک HTML و اتریبیوت‌های جاوااسکریپت
DANGEROUS_PATTERNS = [
    re.compile(r"<script.*?>.*?</script>", re.IGNORECASE | re.DOTALL),
    re.compile(r"<iframe.*?>.*?</iframe>", re.IGNORECASE | re.DOTALL),
    re.compile(r"<object.*?>.*?</object>", re.IGNORECASE | re.DOTALL),
    re.compile(r"<embed.*?>.*?</embed>", re.IGNORECASE | re.DOTALL),
    re.compile(r"javascript:", re.IGNORECASE),
    re.compile(r"onload\s*=", re.IGNORECASE),
    re.compile(r"onerror\s*=", re.IGNORECASE),
    re.compile(r"onclick\s*=", re.IGNORECASE),
]


def sanitize_text(text: str) -> str:
    # جلوگیری ساده از XSS با حذف تگ‌های اسکریپت و کدهای خطرناک
    if not text:
        return text

    sanitized = text
    for pattern in DANGEROUS_PATTERNS:
        sanitized = pattern.sub("", sanitized)

    # تبدیل کاراکترهای کلیدی به معادل‌های امن HTML در صورت باقی ماندن تگ‌های مشکوک
    sanitized = sanitized.replace("<", "&lt;").replace(">", "&gt;")
    return sanitized.strip()
