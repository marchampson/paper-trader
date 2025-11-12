from fastapi import APIRouter, HTTPException, Query
from typing import List, Optional
from pydantic import BaseModel

from services.market_data import market_data_service

router = APIRouter()


# Schemas
class Quote(BaseModel):
    symbol: str
    price: float
    open: float
    high: float
    low: float
    volume: int
    timestamp: str
    change: float
    change_percent: float


class OHLCVBar(BaseModel):
    time: int
    open: float
    high: float
    low: float
    close: float
    volume: int


class SymbolSearch(BaseModel):
    symbol: str
    name: str
    exchange: str
    type: str


class TechnicalIndicators(BaseModel):
    sma_20: Optional[float]
    sma_50: Optional[float]
    sma_200: Optional[float]
    rsi: Optional[float]


# Routes
@router.get("/quote/{symbol}", response_model=Quote)
async def get_quote(symbol: str):
    """Get real-time quote for a symbol"""
    quote = await market_data_service.get_quote(symbol)
    if not quote:
        raise HTTPException(status_code=404, detail=f"Symbol {symbol} not found")
    return quote


@router.get("/historical/{symbol}", response_model=List[OHLCVBar])
async def get_historical_data(
    symbol: str,
    interval: str = Query("1d", description="Data interval (1m, 5m, 15m, 1h, 1d)"),
    period: str = Query("1y", description="Time period (1d, 5d, 1mo, 3mo, 6mo, 1y, 2y, 5y)")
):
    """Get historical OHLCV data"""
    data = await market_data_service.get_historical_data(symbol, interval, period)
    if not data:
        raise HTTPException(status_code=404, detail=f"No data found for {symbol}")
    return data


@router.get("/intraday/{symbol}", response_model=List[OHLCVBar])
async def get_intraday_data(
    symbol: str,
    days: int = Query(5, description="Number of days")
):
    """Get intraday data"""
    data = await market_data_service.get_intraday_data(symbol, days)
    if not data:
        raise HTTPException(status_code=404, detail=f"No data found for {symbol}")
    return data


@router.get("/search")
async def search_symbols(query: str) -> List[SymbolSearch]:
    """Search for stock symbols"""
    results = await market_data_service.search_symbols(query)
    return results


@router.get("/status")
async def get_market_status():
    """Get market status"""
    return await market_data_service.get_market_status()


@router.get("/indicators/{symbol}", response_model=TechnicalIndicators)
async def get_technical_indicators(
    symbol: str,
    period: str = Query("3mo", description="Time period for calculation")
):
    """Get technical indicators for a symbol"""
    indicators = await market_data_service.calculate_technical_indicators(symbol, period)
    return indicators
