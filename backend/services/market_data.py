import yfinance as yf
import pandas as pd
import asyncio
from datetime import datetime, timedelta
from typing import Dict, List, Optional
import aiohttp


class MarketDataService:
    """Service for fetching and managing market data"""

    def __init__(self):
        self.cache: Dict = {}
        self.subscribers: Dict[str, List] = {}
        self.running = False

    async def start(self):
        """Start the market data service"""
        self.running = True
        print("📊 Market Data Service started")

    async def stop(self):
        """Stop the market data service"""
        self.running = False
        print("📊 Market Data Service stopped")

    async def get_quote(self, symbol: str) -> Dict:
        """Get real-time quote for a symbol"""
        try:
            ticker = yf.Ticker(symbol)
            info = ticker.info
            history = ticker.history(period="1d", interval="1m")

            if history.empty:
                return None

            latest = history.iloc[-1]

            return {
                "symbol": symbol,
                "price": float(latest['Close']),
                "open": float(latest['Open']),
                "high": float(latest['High']),
                "low": float(latest['Low']),
                "volume": int(latest['Volume']),
                "timestamp": datetime.now().isoformat(),
                "change": float(latest['Close'] - latest['Open']),
                "change_percent": float(((latest['Close'] - latest['Open']) / latest['Open']) * 100),
            }
        except Exception as e:
            print(f"Error fetching quote for {symbol}: {e}")
            return None

    async def get_historical_data(
        self,
        symbol: str,
        interval: str = "1d",
        period: str = "1y"
    ) -> List[Dict]:
        """
        Get historical OHLCV data

        Args:
            symbol: Stock symbol
            interval: Data interval (1m, 5m, 15m, 1h, 1d, etc.)
            period: Time period (1d, 5d, 1mo, 3mo, 6mo, 1y, 2y, 5y, max)
        """
        try:
            ticker = yf.Ticker(symbol)
            df = ticker.history(period=period, interval=interval)

            if df.empty:
                return []

            data = []
            for timestamp, row in df.iterrows():
                data.append({
                    "time": int(timestamp.timestamp()),
                    "open": float(row['Open']),
                    "high": float(row['High']),
                    "low": float(row['Low']),
                    "close": float(row['Close']),
                    "volume": int(row['Volume']),
                })

            return data
        except Exception as e:
            print(f"Error fetching historical data for {symbol}: {e}")
            return []

    async def get_intraday_data(
        self,
        symbol: str,
        days: int = 5
    ) -> List[Dict]:
        """Get intraday data for recent days"""
        return await self.get_historical_data(
            symbol=symbol,
            interval="5m",
            period=f"{days}d"
        )

    async def search_symbols(self, query: str) -> List[Dict]:
        """Search for stock symbols"""
        try:
            # Using yfinance search (limited functionality)
            ticker = yf.Ticker(query.upper())
            info = ticker.info

            if info and 'symbol' in info:
                return [{
                    "symbol": info.get('symbol', query.upper()),
                    "name": info.get('longName', info.get('shortName', query)),
                    "exchange": info.get('exchange', 'N/A'),
                    "type": "stock"
                }]
            return []
        except Exception as e:
            print(f"Error searching symbols: {e}")
            return []

    async def get_market_status(self) -> Dict:
        """Get market status (open/closed)"""
        now = datetime.now()
        # Simple check for US market hours (9:30 AM - 4:00 PM ET, Mon-Fri)
        weekday = now.weekday()
        hour = now.hour

        is_open = weekday < 5 and 9 <= hour < 16

        return {
            "is_open": is_open,
            "timestamp": now.isoformat(),
            "timezone": "America/New_York"
        }

    async def calculate_technical_indicators(
        self,
        symbol: str,
        period: str = "3mo"
    ) -> Dict:
        """Calculate technical indicators for a symbol"""
        try:
            ticker = yf.Ticker(symbol)
            df = ticker.history(period=period)

            if df.empty:
                return {}

            # Calculate moving averages
            df['SMA_20'] = df['Close'].rolling(window=20).mean()
            df['SMA_50'] = df['Close'].rolling(window=50).mean()
            df['SMA_200'] = df['Close'].rolling(window=200).mean()

            # Calculate RSI
            delta = df['Close'].diff()
            gain = (delta.where(delta > 0, 0)).rolling(window=14).mean()
            loss = (-delta.where(delta < 0, 0)).rolling(window=14).mean()
            rs = gain / loss
            df['RSI'] = 100 - (100 / (1 + rs))

            # Get latest values
            latest = df.iloc[-1]

            return {
                "sma_20": float(latest['SMA_20']) if not pd.isna(latest['SMA_20']) else None,
                "sma_50": float(latest['SMA_50']) if not pd.isna(latest['SMA_50']) else None,
                "sma_200": float(latest['SMA_200']) if not pd.isna(latest['SMA_200']) else None,
                "rsi": float(latest['RSI']) if not pd.isna(latest['RSI']) else None,
            }
        except Exception as e:
            print(f"Error calculating indicators: {e}")
            return {}


# Singleton instance
market_data_service = MarketDataService()
