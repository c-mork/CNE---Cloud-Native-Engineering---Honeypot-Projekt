import re

# Ordered list: the first matching rule wins, so the most severe come first.
# These are simple heuristics, not a real WAF. They only label the data.
RULES = [
    ("SQL Injection", "High", re.compile(
        r"""(['"])\s*(or|and)\s+['"\d]|union\s+select|;\s*(drop|delete|insert|update)\s|--\s*$|sleep\s*\(|benchmark\s*\(""",
        re.IGNORECASE)),
    ("Command Injection", "High", re.compile(
        r"(;|\|\||&&|\|)\s*(cat|ls|whoami|id|wget|curl|nc|bash|sh)\b|\$\(|`",
        re.IGNORECASE)),
    ("XSS Attempt", "Medium", re.compile(
        r"<\s*script|javascript:|onerror\s*=|onload\s*=|<\s*img[^>]+src",
        re.IGNORECASE)),
    ("Path Traversal", "Medium", re.compile(
        r"\.\./|\.\.\\|%2e%2e|/etc/passwd|c:\\windows",
        re.IGNORECASE)),
]


def classify(username: str, password: str) -> tuple[str, str]:
    """Returns (classification, severity) for one login attempt."""
    for label, severity, pattern in RULES:
        if pattern.search(username) or pattern.search(password):
            return label, severity
    return "Login Attempt", "Low"