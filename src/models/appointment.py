import uuid
from datetime import UTC, datetime
from enum import Enum
from uuid import uuid4

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    DateTime,
    ForeignKey,
    Index,
    Numeric,
    String,
    text,
)
from sqlalchemy import Enum as SAEnum
from sqlalchemy.orm import Mapped, mapped_column

from src.database import Base


class Status(Enum):
    PENDING_PAYMENT = "PENDING_PAYMENT"
    BOOKED = "BOOKED"
    CANCELED = "CANCELED"
    COMPLETED = "COMPLETED"
    NO_SHOW = "NO_SHOW"


class Appointment(Base):
    __tablename__ = "appointments"
    __table_args__ = (
        # An appointment is either a regular service (nail type) or a monthly set
        # model, never both. monthly set bookings never carry a design tier.
        CheckConstraint(
            "(nail_type_id IS NOT NULL) <> (monthly_set_model_id IS NOT NULL)",
            name="ck_appointments_one_service",
        ),
        CheckConstraint(
            "monthly_set_model_id IS NULL OR design_tier_id IS NULL",
            name="ck_appointments_monthly_set_no_tier",
        ),
        # A monthly set model can be held by at most one live appointment.
        # CANCELED and NO_SHOW free it again.
        Index(
            "uq_appointments_monthly_set_active",
            "monthly_set_model_id",
            unique=True,
            postgresql_where=text(
                "status IN ('PENDING_PAYMENT', 'BOOKED', 'COMPLETED')"
            ),
        ),
    )

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid4)
    # Null for monthly set bookings, which reference monthly_set_model_id instead.
    nail_type_id: Mapped[uuid.UUID | None] = mapped_column(
        ForeignKey("nail_types.id"), nullable=True
    )
    monthly_set_model_id: Mapped[uuid.UUID | None] = mapped_column(
        ForeignKey("monthly_set_models.id"), nullable=True
    )
    design_tier_id: Mapped[uuid.UUID | None] = mapped_column(
        ForeignKey("design_tiers.id"), nullable=True
    )
    client_email: Mapped[str] = mapped_column(String(255), nullable=False)
    start_time: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False
    )
    end_time: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    status: Mapped[Status] = mapped_column(SAEnum(Status), nullable=False)
    quoted_price: Mapped[float] = mapped_column(Numeric(8, 2), nullable=False)
    ai_confidence: Mapped[str | None] = mapped_column(String(20), nullable=True)
    ai_reasoning: Mapped[str | None] = mapped_column(String(1000), nullable=True)
    # S3 object key of the client's uploaded nail photo. Nullable — Japanese
    # Manicure bookings skip the analyze step and have no photo.
    image_key: Mapped[str | None] = mapped_column(String(512), nullable=True)
    # Client requested removal of existing nails — flat surcharge applied at
    # booking (price only, no duration change).
    needs_removal: Mapped[bool] = mapped_column(
        Boolean, nullable=False, default=False, server_default="false"
    )
    # How the appointment was created: "web" (client self-booked via the site)
    # or "instagram" (admin entered it manually for a client who booked via IG).
    source: Mapped[str] = mapped_column(
        String(20), nullable=False, default="web", server_default="web"
    )
    # Stripe fields
    stripe_session_id: Mapped[str | None] = mapped_column(String(255), nullable=True)
    stripe_payment_intent_id: Mapped[str | None] = mapped_column(
        String(255), nullable=True
    )
    # When the "time for your next set" email went out. Null means not sent yet.
    rebooking_sent_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(UTC)
    )
