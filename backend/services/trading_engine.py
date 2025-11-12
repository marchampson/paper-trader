from datetime import datetime
from typing import Dict, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update
from models import Account, Position, Order, OrderSide, OrderType, OrderStatus
from .market_data import market_data_service


class TradingEngine:
    """Paper trading engine for simulating trades"""

    async def place_order(
        self,
        db: AsyncSession,
        account_id: int,
        symbol: str,
        side: OrderSide,
        order_type: OrderType,
        quantity: float,
        price: Optional[float] = None,
        strategy: Optional[str] = None
    ) -> Order:
        """Place a new order"""

        # Get current market price for validation
        quote = await market_data_service.get_quote(symbol)
        if not quote:
            raise ValueError(f"Unable to get quote for {symbol}")

        market_price = quote['price']

        # Create the order
        order = Order(
            account_id=account_id,
            symbol=symbol,
            side=side,
            order_type=order_type,
            quantity=quantity,
            price=price if order_type != OrderType.MARKET else None,
            strategy=strategy,
            status=OrderStatus.PENDING
        )

        db.add(order)
        await db.flush()

        # Execute market orders immediately
        if order_type == OrderType.MARKET:
            await self.execute_order(db, order, market_price)

        await db.commit()
        await db.refresh(order)

        return order

    async def execute_order(
        self,
        db: AsyncSession,
        order: Order,
        execution_price: float
    ) -> bool:
        """Execute an order"""

        # Get account
        account_result = await db.execute(
            select(Account).where(Account.id == order.account_id)
        )
        account = account_result.scalar_one_or_none()

        if not account:
            order.status = OrderStatus.REJECTED
            return False

        # Calculate order value
        order_value = execution_price * order.quantity

        # Check if account has sufficient funds for buy orders
        if order.side == OrderSide.BUY:
            if account.cash < order_value:
                order.status = OrderStatus.REJECTED
                return False

            # Deduct cash
            account.cash -= order_value

            # Update or create position
            position_result = await db.execute(
                select(Position).where(
                    Position.account_id == order.account_id,
                    Position.symbol == order.symbol
                )
            )
            position = position_result.scalar_one_or_none()

            if position:
                # Update existing position
                total_quantity = position.quantity + order.quantity
                total_cost = (position.entry_price * position.quantity) + order_value
                position.entry_price = total_cost / total_quantity
                position.quantity = total_quantity
                position.current_price = execution_price
                position.calculate_pnl(execution_price)
            else:
                # Create new position
                position = Position(
                    account_id=order.account_id,
                    symbol=order.symbol,
                    quantity=order.quantity,
                    entry_price=execution_price,
                    current_price=execution_price
                )
                db.add(position)

        elif order.side == OrderSide.SELL:
            # Get position
            position_result = await db.execute(
                select(Position).where(
                    Position.account_id == order.account_id,
                    Position.symbol == order.symbol
                )
            )
            position = position_result.scalar_one_or_none()

            if not position:
                raise ValueError(f"No position found for {order.symbol}")

            if position.quantity < order.quantity:
                raise ValueError(f"Insufficient shares. You have {position.quantity} but trying to sell {order.quantity}")

            # Add cash from sale
            account.cash += order_value

            # Update position
            position.quantity -= order.quantity
            if position.quantity == 0:
                await db.delete(position)
            else:
                position.current_price = execution_price
                position.calculate_pnl(execution_price)

        # Update order status
        order.status = OrderStatus.FILLED
        order.filled_price = execution_price
        order.filled_at = datetime.now()

        # Update account values
        await self.update_account_values(db, account)

        return True

    async def update_account_values(self, db: AsyncSession, account: Account):
        """Recalculate account portfolio value and buying power"""

        # Get all positions
        positions_result = await db.execute(
            select(Position).where(Position.account_id == account.id)
        )
        positions = positions_result.scalars().all()

        # Calculate total portfolio value
        portfolio_value = 0.0
        for position in positions:
            portfolio_value += position.quantity * position.current_price

        account.portfolio_value = portfolio_value
        account.buying_power = account.cash  # Simplified - no margin

    async def update_position_prices(self, db: AsyncSession, account_id: int):
        """Update current prices for all positions"""

        positions_result = await db.execute(
            select(Position).where(Position.account_id == account_id)
        )
        positions = positions_result.scalars().all()

        for position in positions:
            quote = await market_data_service.get_quote(position.symbol)
            if quote:
                position.calculate_pnl(quote['price'])

        # Get account and update values
        account_result = await db.execute(
            select(Account).where(Account.id == account_id)
        )
        account = account_result.scalar_one_or_none()

        if account:
            await self.update_account_values(db, account)

        await db.commit()

    async def cancel_order(self, db: AsyncSession, order_id: int) -> bool:
        """Cancel a pending order"""

        order_result = await db.execute(
            select(Order).where(Order.id == order_id)
        )
        order = order_result.scalar_one_or_none()

        if not order or order.status != OrderStatus.PENDING:
            return False

        order.status = OrderStatus.CANCELLED
        await db.commit()

        return True


# Singleton instance
trading_engine = TradingEngine()
