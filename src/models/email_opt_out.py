from datetime import UTC, datetime

from sqlalchemy import DateTime, String
from sqlalchemy.orm import Mapped, mapped_column

from src.database import Base


class EmailOptOut(Base):
    """A client address that asked to stop getting marketing emails.

    Booking confirmations and reminders still go out. Only marketing emails
    such as the rebooking nudge check this table. Emails are stored lowercase.
    """

    __tablename__ = "email_opt_outs"

    email: Mapped[str] = mapped_column(String(255), primary_key=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=lambda: datetime.now(UTC)
    )
