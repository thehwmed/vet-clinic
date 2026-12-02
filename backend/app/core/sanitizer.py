import re
import html


# Patterns for risky HTML tags and JS attributes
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
    # Simple XSS guard: strip script tags and risky code
    if not text:
        return text

    sanitized = text
    for pattern in DANGEROUS_PATTERNS:
        sanitized = pattern.sub("", sanitized)

    # Escape key chars to safe HTML if odd tags remain
    sanitized = sanitized.replace("<", "&lt;").replace(">", "&gt;")
    return sanitized.strip()
