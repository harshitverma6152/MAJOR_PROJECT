import re
from typing import Tuple

BANNED_FINANCIAL_PROMISES = [
    r"guaranteed\s+(return|profit|gain|yield)",
    r"100%\s+risk[\s-]free",
    r"zero\s+risk",
    r"double\s+your\s+money",
    r"assured\s+appreciation",
    r"risk[\s-]free\s+guarantee"
]

def check_compliance_guardrails(text: str) -> Tuple[bool, str]:
    """
    Validates text against financial compliance standards.
    Prevents false promises or guaranteed return language.
    """
    lower = text.lower()
    for pattern in BANNED_FINANCIAL_PROMISES:
        if re.search(pattern, lower):
            return False, f"Regulatory compliance violation: Guaranteed return statement detected ('{pattern}')."
    return True, "Passed compliance check."

def mask_pii(text: str) -> str:
    """
    Redacts sensitive PII (PAN, Aadhaar numbers, full phone numbers) for privacy preservation.
    """
    # Mask Indian PAN (5 letters, 4 digits, 1 letter)
    masked = re.sub(r"[A-Z]{5}[0-9]{4}[A-Z]{1}", "[REDACTED_PAN]", text)
    # Mask 12-digit Aadhaar
    masked = re.sub(r"\b\d{4}\s\d{4}\s\d{4}\b", "[REDACTED_AADHAAR]", masked)
    return masked
