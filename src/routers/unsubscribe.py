"""Public unsubscribe endpoint for marketing emails.

Anyone can call it. The HMAC token from the email link is the gate: only the
holder of a link we sent can opt that address out.
"""

from fastapi import APIRouter, Depends, HTTPException, Request, Response
from pydantic import BaseModel, Field
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.ext.asyncio import AsyncSession

from src.database import get_db
from src.limiter import limiter
from src.models.email_opt_out import EmailOptOut
from src.services.email_optout import read_unsubscribe_token

router = APIRouter()


class UnsubscribeRequest(BaseModel):
    token: str = Field(min_length=1, max_length=600)


@router.post("/api/unsubscribe", status_code=204)
@limiter.limit("20/hour")
async def unsubscribe(
    request: Request,
    data: UnsubscribeRequest,
    db: AsyncSession = Depends(get_db),
):
    email = read_unsubscribe_token(data.token)
    if email is None:
        raise HTTPException(status_code=400, detail="Invalid unsubscribe link")

    # Idempotent: clicking the link twice is fine.
    await db.execute(
        insert(EmailOptOut).values(email=email).on_conflict_do_nothing(index_elements=["email"])
    )
    await db.commit()
    return Response(status_code=204)
