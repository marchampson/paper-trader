from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from typing import List, Optional
from pydantic import BaseModel
from datetime import datetime

from models import get_db, User, Account, Order, OrderSide, OrderType, OrderStatus
from api.auth import get_current_user
from services.trading_engine import trading_engine

router = APIRouter()


# Schemas
class OrderCreate(BaseModel):
    symbol: str
    side: OrderSide
    order_type: OrderType
    quantity: float
    price: Optional[float] = None
    strategy: Optional[str] = None


class OrderResponse(BaseModel):
    id: int
    symbol: str
    side: OrderSide
    order_type: OrderType
    quantity: float
    price: Optional[float]
    filled_price: Optional[float]
    status: OrderStatus
    strategy: Optional[str]
    created_at: datetime
    filled_at: Optional[datetime]


class AccountResponse(BaseModel):
    id: int
    account_type: str
    balance: float
    buying_power: float
    portfolio_value: float
    cash: float


# Routes
@router.get("/account", response_model=AccountResponse)
async def get_account(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Get user's trading account"""
    result = await db.execute(
        select(Account).where(
            Account.user_id == current_user.id,
            Account.is_active == True
        )
    )
    account = result.scalar_one_or_none()

    if not account:
        raise HTTPException(status_code=404, detail="Account not found")

    # Update position prices before returning account
    await trading_engine.update_position_prices(db, account.id)

    await db.refresh(account)
    return account


@router.post("/orders", response_model=OrderResponse)
async def place_order(
    order_data: OrderCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Place a new order"""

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

    try:
        order = await trading_engine.place_order(
            db=db,
            account_id=account.id,
            symbol=order_data.symbol,
            side=order_data.side,
            order_type=order_data.order_type,
            quantity=order_data.quantity,
            price=order_data.price,
            strategy=order_data.strategy
        )
        return order
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/orders", response_model=List[OrderResponse])
async def get_orders(
    limit: int = 50,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Get user's order history"""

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

    # Get orders
    orders_result = await db.execute(
        select(Order)
        .where(Order.account_id == account.id)
        .order_by(desc(Order.created_at))
        .limit(limit)
    )
    orders = orders_result.scalars().all()

    return orders


@router.delete("/orders/{order_id}")
async def cancel_order(
    order_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Cancel a pending order"""

    # Verify order belongs to user
    result = await db.execute(
        select(Order).where(Order.id == order_id)
    )
    order = result.scalar_one_or_none()

    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    # Verify ownership
    account_result = await db.execute(
        select(Account).where(
            Account.id == order.account_id,
            Account.user_id == current_user.id
        )
    )
    if not account_result.scalar_one_or_none():
        raise HTTPException(status_code=403, detail="Not authorized")

    success = await trading_engine.cancel_order(db, order_id)

    if not success:
        raise HTTPException(status_code=400, detail="Cannot cancel this order")

    return {"message": "Order cancelled"}
