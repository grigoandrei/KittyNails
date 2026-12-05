"""Rebooking nudge: email clients 3 weeks after a completed visit.

Runs from the hourly reminder loop. Each appointment gets at most one email,
tracked by rebooking_sent_at.
"""

import logging
from datetime import UTC, datetime, timedelta

from sqlalchemy import and_, exists, func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import aliased

from src.models.appointment import Appointment, Status
from src.models.email_opt_out import EmailOptOut
from src.models.nail_type import NailType
from src.services.appointment_service import REMOVAL_ONLY_NAME
from src.services.email_optout import PLACEHOLDER_EMAIL_DOMAIN, normalize_email
from src.services.email_service import send_rebooking_email

logger = logging.getLogger(__name__)

REBOOKING_AFTER = timedelta(days=21)
# The artist may mark a visit COMPLETED a few days late, so keep a week of
# catch-up. Anything older than this is skipped for good.
REBOOKING_WINDOW = timedelta(days=7)

# Statuses that mean the client already came back or will come back.
_RETURNING = (Status.PENDING_PAYMENT, Status.BOOKED, Status.COMPLETED)


async def find_rebooking_candidates(
    db: AsyncSession, now: datetime | None = None
) -> list[Appointment]:
    now = now or datetime.now(UTC)
    newest = now - REBOOKING_AFTER
    oldest = newest - REBOOKING_WINDOW
    email = func.lower(Appointment.client_email)
    later = aliased(Appointment)

    query = (
        select(Appointment)
        .outerjoin(NailType, NailType.id == Appointment.nail_type_id)
        .where(
            Appointment.status == Status.COMPLETED,
            Appointment.end_time <= newest,
            Appointment.end_time > oldest,
            Appointment.rebooking_sent_at.is_(None),
            # Monthly set bookings have no nail type and still qualify.
            or_(NailType.id.is_(None), NailType.name != REMOVAL_ONLY_NAME),
            ~email.like(f"%{PLACEHOLDER_EMAIL_DOMAIN}"),
            ~exists().where(EmailOptOut.email == email),
            # Skip clients who already booked again or came back since.
            ~exists().where(
                and_(
                    func.lower(later.client_email) == email,
                    later.id != Appointment.id,
                    later.start_time > Appointment.start_time,
                    later.status.in_(_RETURNING),
                )
            ),
        )
        .order_by(Appointment.end_time)
    )
    return list((await db.execute(query)).scalars().all())


async def send_rebooking_emails(db: AsyncSession, now: datetime | None = None) -> dict:
    now = now or datetime.now(UTC)
    candidates = await find_rebooking_candidates(db, now)

    sent = 0
    seen: set[str] = set()
    for appointment in candidates:
        address = normalize_email(appointment.client_email)
        if address in seen:
            continue
        seen.add(address)
        # A failed send stays unmarked and is retried next hour.
        if await send_rebooking_email(appointment.client_email):
            appointment.rebooking_sent_at = now
            await db.commit()
            sent += 1

    logger.info("Sent %d rebooking emails out of %d candidates", sent, len(candidates))
    return {"rebooking_sent": sent, "rebooking_candidates": len(candidates)}
