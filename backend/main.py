from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import uvicorn

from api import auth, market, trading, alerts, positions
from services.websocket_manager import WebSocketManager
from services.market_data import MarketDataService
from models.database import init_db

# WebSocket manager instance
ws_manager = WebSocketManager()
market_service = MarketDataService()


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup and shutdown events"""
    # Startup
    await init_db()
    await market_service.start()
    print("🚀 Application started")
    yield
    # Shutdown
    await market_service.stop()
    print("👋 Application shutdown")


app = FastAPI(
    title="Stock Trading Platform",
    description="Real-time stock trading platform with paper trading",
    version="1.0.0",
    lifespan=lifespan
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(market.router, prefix="/api/market", tags=["Market Data"])
app.include_router(trading.router, prefix="/api/trading", tags=["Trading"])
app.include_router(alerts.router, prefix="/api/alerts", tags=["Alerts"])
app.include_router(positions.router, prefix="/api/positions", tags=["Positions"])


@app.get("/")
async def root():
    return {"message": "Stock Trading Platform API", "status": "running"}


@app.get("/health")
async def health():
    return {"status": "healthy"}


@app.websocket("/ws/{client_id}")
async def websocket_endpoint(websocket: WebSocket, client_id: str):
    """WebSocket endpoint for real-time market data"""
    await ws_manager.connect(websocket, client_id)
    try:
        while True:
            data = await websocket.receive_json()

            if data.get("type") == "subscribe":
                symbol = data.get("symbol")
                await ws_manager.subscribe_symbol(client_id, symbol)

            elif data.get("type") == "unsubscribe":
                symbol = data.get("symbol")
                await ws_manager.unsubscribe_symbol(client_id, symbol)

    except WebSocketDisconnect:
        ws_manager.disconnect(client_id)


if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True
    )
