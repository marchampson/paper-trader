from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from typing import List, Optional
from pydantic import BaseModel
from datetime import datetime

from models import get_db, User, Alert, AlertType
from api.auth import get_current_user

router = APIRouter()


# Schemas
class AlertCreate(BaseModel):
    symbol: str
    alert_type: AlertType
    price: float
    message: Optional[str] = None
    strategy: Optional[str] = None


class AlertResponse(BaseModel):
    id: int
    symbol: str
    alert_type: AlertType
    price: float
    message: Optional[str]
    strategy: Optional[str]
    is_triggered: bool
    is_read: bool
    triggered_at: Optional[datetime]
    created_at: datetime


# Routes
@router.post("/", response_model=AlertResponse)
async def create_alert(
    alert_data: AlertCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Create a new alert"""

    alert = Alert(
        user_id=current_user.id,
        symbol=alert_data.symbol,
        alert_type=alert_data.alert_type,
        price=alert_data.price,
        message=alert_data.message,
        strategy=alert_data.strategy
    )

    db.add(alert)
    await db.commit()
    await db.refresh(alert)

    return alert


@router.get("/", response_model=List[AlertResponse])
async def get_alerts(
    limit: int = 50,
    unread_only: bool = False,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Get user's alerts"""

    query = select(Alert).where(Alert.user_id == current_user.id)

    if unread_only:
        query = query.where(Alert.is_read == False)

    query = query.order_by(desc(Alert.created_at)).limit(limit)

    result = await db.execute(query)
    alerts = result.scalars().all()

    return alerts


@router.patch("/{alert_id}/read")
async def mark_alert_read(
    alert_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Mark an alert as read"""

    result = await db.execute(
        select(Alert).where(
            Alert.id == alert_id,
            Alert.user_id == current_user.id
        )
    )
    alert = result.scalar_one_or_none()

    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")

    alert.is_read = True
    await db.commit()

    return {"message": "Alert marked as read"}


@router.delete("/{alert_id}")
async def delete_alert(
    alert_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Delete an alert"""

    result = await db.execute(
        select(Alert).where(
            Alert.id == alert_id,
            Alert.user_id == current_user.id
        )
    )
    alert = result.scalar_one_or_none()

    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")

    await db.delete(alert)
    await db.commit()

    return {"message": "Alert deleted"}
