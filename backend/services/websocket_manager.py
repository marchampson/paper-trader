from fastapi import WebSocket
from typing import Dict, Set
import asyncio
import json
from .market_data import market_data_service


class WebSocketManager:
    """Manages WebSocket connections and broadcasts market data"""

    def __init__(self):
        self.active_connections: Dict[str, WebSocket] = {}
        self.symbol_subscribers: Dict[str, Set[str]] = {}
        self.client_symbols: Dict[str, Set[str]] = {}
        self.broadcast_task = None

    async def connect(self, websocket: WebSocket, client_id: str):
        """Connect a new WebSocket client"""
        await websocket.accept()
        self.active_connections[client_id] = websocket
        self.client_symbols[client_id] = set()
        print(f"✅ Client {client_id} connected")

        # Start broadcast task if not running
        if self.broadcast_task is None:
            self.broadcast_task = asyncio.create_task(self._broadcast_market_data())

    def disconnect(self, client_id: str):
        """Disconnect a WebSocket client"""
        if client_id in self.active_connections:
            del self.active_connections[client_id]

        # Clean up symbol subscriptions
        if client_id in self.client_symbols:
            for symbol in self.client_symbols[client_id]:
                if symbol in self.symbol_subscribers:
                    self.symbol_subscribers[symbol].discard(client_id)
            del self.client_symbols[client_id]

        print(f"❌ Client {client_id} disconnected")

    async def subscribe_symbol(self, client_id: str, symbol: str):
        """Subscribe a client to a symbol"""
        if symbol not in self.symbol_subscribers:
            self.symbol_subscribers[symbol] = set()

        self.symbol_subscribers[symbol].add(client_id)
        self.client_symbols[client_id].add(symbol)
        print(f"📊 Client {client_id} subscribed to {symbol}")

    async def unsubscribe_symbol(self, client_id: str, symbol: str):
        """Unsubscribe a client from a symbol"""
        if symbol in self.symbol_subscribers:
            self.symbol_subscribers[symbol].discard(client_id)

        if client_id in self.client_symbols:
            self.client_symbols[client_id].discard(symbol)

        print(f"📊 Client {client_id} unsubscribed from {symbol}")

    async def send_personal_message(self, message: dict, client_id: str):
        """Send a message to a specific client"""
        if client_id in self.active_connections:
            try:
                await self.active_connections[client_id].send_json(message)
            except Exception as e:
                print(f"Error sending message to {client_id}: {e}")
                self.disconnect(client_id)

    async def broadcast_to_symbol(self, symbol: str, message: dict):
        """Broadcast a message to all subscribers of a symbol"""
        if symbol in self.symbol_subscribers:
            disconnected = []
            for client_id in self.symbol_subscribers[symbol]:
                if client_id in self.active_connections:
                    try:
                        await self.active_connections[client_id].send_json(message)
                    except Exception as e:
                        print(f"Error broadcasting to {client_id}: {e}")
                        disconnected.append(client_id)

            # Clean up disconnected clients
            for client_id in disconnected:
                self.disconnect(client_id)

    async def _broadcast_market_data(self):
        """Background task to broadcast market data updates"""
        while True:
            try:
                # Update data for all subscribed symbols
                for symbol in list(self.symbol_subscribers.keys()):
                    if self.symbol_subscribers[symbol]:
                        quote = await market_data_service.get_quote(symbol)
                        if quote:
                            message = {
                                "type": "quote_update",
                                "data": quote
                            }
                            await self.broadcast_to_symbol(symbol, message)

                await asyncio.sleep(5)  # Update every 5 seconds
            except Exception as e:
                print(f"Error in broadcast task: {e}")
                await asyncio.sleep(5)
