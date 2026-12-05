"""Marketing email opt-outs: placeholder addresses and unsubscribe tokens."""

import base64
import binascii
import hashlib
import hmac

from src.config import settings

# The artist books Instagram clients with fake addresses like
# "moremoxie@instagram.com". They are not real inboxes, so never email them.
PLACEHOLDER_EMAIL_DOMAIN = "@instagram.com"


def normalize_email(email: str) -> str:
    return email.strip().lower()


def is_placeholder_email(email: str) -> bool:
    return normalize_email(email).endswith(PLACEHOLDER_EMAIL_DOMAIN)


def _signature(email: str) -> str:
    # The "unsubscribe:" prefix keeps this HMAC separate from anything else
    # signed with JWT_SECRET, so a token here can never pass as an admin JWT.
    message = f"unsubscribe:{normalize_email(email)}".encode()
    return hmac.new(settings.JWT_SECRET.encode(), message, hashlib.sha256).hexdigest()


def make_unsubscribe_token(email: str) -> str:
    """Opaque token for the unsubscribe link: base64url(email).hmac."""
    encoded = base64.urlsafe_b64encode(normalize_email(email).encode()).decode().rstrip("=")
    return f"{encoded}.{_signature(email)}"


def read_unsubscribe_token(token: str) -> str | None:
    """Return the email the token was issued for, or None if it is not valid."""
    encoded, sep, signature = token.partition(".")
    if not sep or not encoded or not signature:
        return None
    try:
        padded = encoded + "=" * (-len(encoded) % 4)
        email = base64.urlsafe_b64decode(padded.encode()).decode()
    except (binascii.Error, UnicodeDecodeError, ValueError):
        return None
    if not hmac.compare_digest(signature, _signature(email)):
        return None
    return normalize_email(email)


def unsubscribe_url(email: str) -> str:
    # The token sits in the URL fragment. Browsers never send the fragment to
    # the server, so the address does not land in nginx access logs.
    site = settings.FRONTEND_URL.rstrip("/")
    return f"{site}/unsubscribe#t={make_unsubscribe_token(email)}"
