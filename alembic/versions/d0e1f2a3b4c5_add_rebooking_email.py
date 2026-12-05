"""Add rebooking_sent_at and the email_opt_outs table

Revision ID: d0e1f2a3b4c5
Revises: b8c9d0e1f2a3
Create Date: 2026-12-05 12:00:00.000000
"""

import sqlalchemy as sa

from alembic import op

revision = "d0e1f2a3b4c5"
down_revision = "b8c9d0e1f2a3"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column(
        "appointments",
        sa.Column("rebooking_sent_at", sa.DateTime(timezone=True), nullable=True),
    )
    op.create_table(
        "email_opt_outs",
        sa.Column("email", sa.String(255), primary_key=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )


def downgrade() -> None:
    op.drop_table("email_opt_outs")
    op.drop_column("appointments", "rebooking_sent_at")
