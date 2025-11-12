from sqlalchemy import Column, Integer, String, Float, DateTime, Boolean, ForeignKey, Enum, JSON
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from .database import Base
import enum


class AlertType(str, enum.Enum):
    BUY_ZONE_ENTERED = "BUY_ZONE_ENTERED"
    SELL_ZONE_ENTERED = "SELL_ZONE_ENTERED"
    PRICE_TARGET = "PRICE_TARGET"
    STOP_LOSS = "STOP_LOSS"


class Alert(Base):
    __tablename__ = "alerts"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    symbol = Column(String, nullable=False, index=True)
    alert_type = Column(Enum(AlertType), nullable=False)
    price = Column(Float, nullable=False)
    message = Column(String, nullable=True)
    strategy = Column(String, nullable=True)
    extra_data = Column(JSON, nullable=True)  # Additional data
    is_triggered = Column(Boolean, default=False)
    is_read = Column(Boolean, default=False)
    triggered_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    user = relationship("User", back_populates="alerts")
