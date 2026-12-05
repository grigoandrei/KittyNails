"""Rebooking nudge 3 weeks after a visit, plus the unsubscribe flow."""

from datetime import UTC, datetime, timedelta
from unittest.mock import AsyncMock, patch

import pytest
from sqlalchemy import select

from src.models.appointment import Appointment, Status
from src.models.email_opt_out import EmailOptOut
from src.models.nail_type import NailType
from src.services import email_service
from src.services.appointment_service import REMOVAL_ONLY_NAME
from src.services.email_optout import (
    is_placeholder_email,
    make_unsubscribe_token,
    read_unsubscribe_token,
    unsubscribe_url,
)
from src.services.rebooking_service import (
    find_rebooking_candidates,
    send_rebooking_emails,
)
from tests.conftest import async_session_test

NOW = datetime(2026, 12, 5, 12, 0, tzinfo=UTC)
DUE = NOW - timedelta(days=22)


async def nail_type(db, name="Regular"):
    existing = (await db.execute(select(NailType).where(NailType.name == name))).scalar_one_or_none()
    if existing:
        return existing
    nt = NailType(name=name, price=40, duration_minutes=90)
    db.add(nt)
    await db.flush()
    return nt


async def add(db, *, email="mia@example.com", end=DUE, status=Status.COMPLETED, service="Regular"):
    nt = await nail_type(db, service)
    appt = Appointment(
        nail_type_id=nt.id,
        client_email=email,
        start_time=end - timedelta(minutes=90),
        end_time=end,
        status=status,
        quoted_price=40,
    )
    db.add(appt)
    await db.commit()
    return appt


async def candidate_emails():
    async with async_session_test() as db:
        return [a.client_email for a in await find_rebooking_candidates(db, NOW)]


async def test_completed_visit_three_weeks_ago_is_a_candidate():
    async with async_session_test() as db:
        await add(db)
    assert await candidate_emails() == ["mia@example.com"]


@pytest.mark.parametrize("days_ago", [20, 29])
async def test_outside_the_window_is_skipped(days_ago):
    async with async_session_test() as db:
        await add(db, end=NOW - timedelta(days=days_ago))
    assert await candidate_emails() == []


@pytest.mark.parametrize("status", [Status.BOOKED, Status.CANCELED, Status.NO_SHOW])
async def test_only_completed_visits_count(status):
    async with async_session_test() as db:
        await add(db, status=status)
    assert await candidate_emails() == []


async def test_instagram_placeholder_is_skipped():
    async with async_session_test() as db:
        await add(db, email="moremoxie@instagram.com")
        await add(db, email="MoreMoxie@Instagram.COM")
    assert await candidate_emails() == []


async def test_removal_only_is_skipped():
    async with async_session_test() as db:
        await add(db, service=REMOVAL_ONLY_NAME)
    assert await candidate_emails() == []


async def test_opted_out_email_is_skipped_case_insensitive():
    async with async_session_test() as db:
        await add(db, email="Mia@Example.com")
        db.add(EmailOptOut(email="mia@example.com"))
        await db.commit()
    assert await candidate_emails() == []


@pytest.mark.parametrize("status", [Status.BOOKED, Status.PENDING_PAYMENT, Status.COMPLETED])
async def test_client_who_already_came_back_or_rebooked_is_skipped(status):
    async with async_session_test() as db:
        await add(db)
        await add(db, email="MIA@example.com", end=NOW + timedelta(days=3), status=status)
    assert await candidate_emails() == []


async def test_canceled_later_booking_does_not_block():
    async with async_session_test() as db:
        await add(db)
        await add(db, end=NOW + timedelta(days=3), status=Status.CANCELED)
    assert await candidate_emails() == ["mia@example.com"]


async def test_send_marks_the_appointment_and_never_sends_twice():
    async with async_session_test() as db:
        appt = await add(db)
    with patch(
        "src.services.rebooking_service.send_rebooking_email",
        new=AsyncMock(return_value=True),
    ) as send:
        async with async_session_test() as db:
            assert (await send_rebooking_emails(db, NOW))["rebooking_sent"] == 1
        async with async_session_test() as db:
            assert (await send_rebooking_emails(db, NOW))["rebooking_sent"] == 0
    send.assert_awaited_once_with("mia@example.com")
    async with async_session_test() as db:
        stored = await db.get(Appointment, appt.id)
        assert stored.rebooking_sent_at == NOW


async def test_failed_send_is_retried_next_run():
    async with async_session_test() as db:
        appt = await add(db)
    with patch(
        "src.services.rebooking_service.send_rebooking_email",
        new=AsyncMock(return_value=False),
    ):
        async with async_session_test() as db:
            await send_rebooking_emails(db, NOW)
    async with async_session_test() as db:
        assert (await db.get(Appointment, appt.id)).rebooking_sent_at is None


class TestTokens:
    @pytest.fixture(autouse=True)
    def setup_database(self):
        """No DB needed."""
        yield

    def test_round_trip_normalizes_email(self):
        assert read_unsubscribe_token(make_unsubscribe_token(" Mia@Example.com ")) == "mia@example.com"

    def test_tampered_token_is_rejected(self):
        token = make_unsubscribe_token("mia@example.com")
        other = make_unsubscribe_token("eve@example.com")
        forged = other.split(".")[0] + "." + token.split(".")[1]
        assert read_unsubscribe_token(forged) is None

    @pytest.mark.parametrize("token", ["", "abc", "abc.", ".abc", "!!!.deadbeef"])
    def test_garbage_is_rejected(self, token):
        assert read_unsubscribe_token(token) is None

    def test_url_keeps_token_in_fragment(self):
        url = unsubscribe_url("mia@example.com")
        assert "/unsubscribe#t=" in url
        assert "mia@example.com" not in url

    def test_placeholder_detection(self):
        assert is_placeholder_email("MoreMoxie@Instagram.com")
        assert not is_placeholder_email("mia@instagram.com.de")
        assert not is_placeholder_email("mia@example.com")

    @patch("src.services.email_service._get_ses_client")
    def test_ses_never_called_for_placeholder(self, get_client):
        assert email_service._send_email("x@instagram.com", "s", "b") is False
        get_client.assert_not_called()

    def test_rebooking_html_has_unsubscribe_link(self):
        html = email_service._rebooking_html("mia@example.com")
        assert "/unsubscribe#t=" in html
        assert "Book your next set" in html


async def test_unsubscribe_endpoint_stores_opt_out_idempotently(client):
    token = make_unsubscribe_token("Mia@Example.com")
    for _ in range(2):
        res = await client.post("/api/unsubscribe", json={"token": token})
        assert res.status_code == 204
    async with async_session_test() as db:
        rows = (await db.execute(select(EmailOptOut))).scalars().all()
        assert [r.email for r in rows] == ["mia@example.com"]


async def test_unsubscribe_endpoint_rejects_bad_token(client):
    res = await client.post("/api/unsubscribe", json={"token": "abc.def"})
    assert res.status_code == 400
    async with async_session_test() as db:
        assert (await db.execute(select(EmailOptOut))).scalars().all() == []
