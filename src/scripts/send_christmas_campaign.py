"""One-off Christmas campaign email to past clients.

Usage, inside the app container:
    python -m src.scripts.send_christmas_campaign /tmp/emails.txt              # dry run
    python -m src.scripts.send_christmas_campaign /tmp/emails.txt --test me@x  # send one test
    python -m src.scripts.send_christmas_campaign /tmp/emails.txt --send       # send to all

The input file holds one email address per line.
"""

import argparse
import sys
import time

from src.config import settings
from src.services.email_service import _base_html, _send_email

SUBJECT = f"Your perfect Christmas nails are waiting 🎄 {settings.STUDIO_NAME}"

# SES default send rate is 14/s on a fresh production account. Stay well under it.
SEND_DELAY_SECONDS = 0.2


def _campaign_html() -> str:
    site = settings.FRONTEND_URL.rstrip("/")
    content = f"""\
<h2 style="margin:0 0 20px; color:#1f2937; font-size:22px;">Christmas nails, anyone? 🎄✨</h2>
<p style="color:#4b5563; font-size:16px; line-height:1.6; margin:0 0 20px;">
    Thank you for visiting us this autumn! The holidays are almost here and it is the perfect
    time to treat yourself to a festive set.
</p>
<p style="color:#4b5563; font-size:16px; line-height:1.6; margin:0 0 20px;">
    You can book your perfect Christmas nails directly on our website. Upload a photo of the
    design you love and get an instant price estimate.
</p>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0"
       style="background-color:#fdf2f8; border-radius:8px; margin-bottom:25px;">
    <tr>
        <td style="padding:20px;">
            <strong style="color:#9d174d; font-size:16px;">💖 Monthly sets</strong><br>
            <span style="color:#374151; font-size:15px; line-height:1.6;">
                Looking for something truly unique? Check out our Monthly sets. Each design is
                one of a kind and can be booked by only one client. Once it is taken, it is gone.
            </span>
        </td>
    </tr>
</table>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0"
       style="background-color:#fff7ed; border:1px solid #fdba74; border-radius:8px; margin-bottom:30px;">
    <tr>
        <td style="padding:20px;">
            <strong style="color:#9a3412; font-size:16px;">⏰ Book soon</strong><br>
            <span style="color:#374151; font-size:15px; line-height:1.6;">
                We are on holiday from <strong>December 21</strong> until <strong>January 2</strong>.
                Slots before Christmas are filling up fast.
            </span>
        </td>
    </tr>
</table>
<table role="presentation" cellspacing="0" cellpadding="0" align="center" style="margin:0 auto 15px;">
    <tr>
        <td style="background-color:#be185d; border-radius:8px;">
            <a href="{site}/" style="display:inline-block; padding:14px 28px; color:#ffffff;
               font-size:16px; font-weight:600; text-decoration:none;">Book your Christmas set</a>
        </td>
    </tr>
</table>
<p style="text-align:center; margin:0 0 30px;">
    <a href="{site}/#monthly-sets" style="color:#be185d; font-size:15px;">See the Monthly sets</a>
</p>
<p style="color:#6b7280; font-size:13px; margin:0 0 20px;">
    See you soon! 🐱
</p>
<p style="color:#9ca3af; font-size:12px; line-height:1.5; margin:0;">
    You get this email because you booked with us before. Don't want emails like this?
    Send us a DM on Instagram and we will remove you from the list.
</p>"""
    return _base_html("Christmas nails at KittyNails", content)


def _load_emails(path: str) -> list[str]:
    seen: set[str] = set()
    emails: list[str] = []
    with open(path) as f:
        for line in f:
            email = line.strip().lower()
            if not email or "@" not in email or email.endswith("@instagram.com"):
                continue
            if email not in seen:
                seen.add(email)
                emails.append(email)
    return emails


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("emails_file")
    group = parser.add_mutually_exclusive_group()
    group.add_argument("--send", action="store_true", help="send to every address")
    group.add_argument("--test", metavar="EMAIL", help="send one copy to this address only")
    args = parser.parse_args()

    if not settings.SES_ENABLED:
        print("SES_ENABLED is false. Nothing will be sent.")
        return 1

    html = _campaign_html()

    if args.test:
        ok = _send_email(args.test, SUBJECT, html)
        print("Test sent" if ok else "Test FAILED")
        return 0 if ok else 1

    emails = _load_emails(args.emails_file)
    print(f"{len(emails)} recipients")
    if not args.send:
        for e in emails:
            print(f"  {e}")
        print("Dry run. Add --send to send.")
        return 0

    failed: list[str] = []
    for i, email in enumerate(emails, 1):
        if not _send_email(email, SUBJECT, html):
            failed.append(email)
        print(f"[{i}/{len(emails)}] {email}")
        time.sleep(SEND_DELAY_SECONDS)

    print(f"Done. Sent {len(emails) - len(failed)}, failed {len(failed)}")
    for e in failed:
        print(f"  FAILED {e}")
    return 0 if not failed else 1


if __name__ == "__main__":
    sys.exit(main())
