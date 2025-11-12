from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List
from pydantic import BaseModel
from datetime import datetime

from models import get_db, User, Account, Position
from api.auth import get_current_user

router = APIRouter()


# Schemas
class PositionResponse(BaseModel):
    id: int
    symbol: str
    quantity: float
    entry_price: float
    current_price: float
    pnl: float
    pnl_percentage: float
    opened_at: datetime


# Routes
@router.get("/", response_model=List[PositionResponse])
async def get_positions(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Get user's current positions"""

    # Get user's account
    result = await db.execute(
        select(Account).where(
            Account.user_id == current_user.id,
            Account.is_active == True
        )
    )
    account = result.scalar_one_or_none()

    if not account:
        return []

    # Get positions
    positions_result = await db.execute(
        select(Position).where(Position.account_id == account.id)
    )
    positions = positions_result.scalars().all()

    return positions


@router.get("/{symbol}", response_model=PositionResponse)
async def get_position(
    symbol: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Get a specific position"""

    # Get user's account
    result = await db.execute(
        select(Account).where(
            Account.user_id == current_user.id,
            Account.is_active == True
        )
    )
    account = result.scalar_one_or_none()

    if not account:
        raise HTTPException(status_code=404, detail="Account not found")

    # Get position
    position_result = await db.execute(
        select(Position).where(
            Position.account_id == account.id,
            Position.symbol == symbol
        )
    )
    position = position_result.scalar_one_or_none()

    if not position:
        raise HTTPException(status_code=404, detail="Position not found")

    return position
