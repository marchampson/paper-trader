# Paper Trader

A practice stock trading application with real-time charts, paper trading, and comprehensive market analysis tools for learning.

## Features

- **Real-time Stock Charts** - Interactive candlestick charts powered by TradingView Lightweight Charts
- **Paper Trading** - Practice trading with virtual money ($100,000 starting balance)
- **Live Market Data** - Real-time quotes and historical data using yfinance
- **Order Management** - Place market, limit, and stop-loss orders
- **Position Tracking** - Monitor your positions with real-time P&L calculations
- **Alert System** - Set alerts for buy/sell zones and price targets
- **Technical Indicators** - Moving averages, RSI, and more
- **Dark Theme UI** - Professional blue-themed interface matching industry standards

## Tech Stack

### Backend
- **FastAPI** - High-performance Python web framework
- **SQLite** - Lightweight database for transactional data
- **SQLAlchemy** - ORM for database operations
- **WebSocket** - Real-time data streaming
- **yfinance** - Free stock market data provider

### Frontend
- **Next.js 14** - React framework with App Router
- **TypeScript** - Type-safe JavaScript
- **TradingView Lightweight Charts** - Professional charting library
- **Tailwind CSS** - Utility-first CSS framework
- **Zustand** - Lightweight state management
- **React Query** - Data fetching and caching

## Project Structure

```
financials/
├── backend/
│   ├── api/              # API route handlers
│   ├── models/           # Database models
│   ├── services/         # Business logic
│   ├── utils/            # Helper functions
│   ├── main.py           # FastAPI application
│   └── requirements.txt  # Python dependencies
├── frontend/
│   ├── app/              # Next.js app directory
│   ├── components/       # React components
│   ├── lib/              # API clients and utilities
│   ├── stores/           # Zustand stores
│   └── types/            # TypeScript types
└── docker-compose.yml    # Docker setup
```

## Getting Started

### Prerequisites

- Python 3.10+
- Node.js 18+

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Create a virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Create a `.env` file (copy from `.env.example`):
```bash
cp .env.example .env
```

5. Start the backend server (database will be auto-created):
```bash
python main.py
```

The API will be available at `http://localhost:8000`
- API docs: `http://localhost:8000/docs`
- Health check: `http://localhost:8000/health`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env.local` file:
```bash
NEXT_PUBLIC_API_URL=http://localhost:8000/api
NEXT_PUBLIC_WS_URL=ws://localhost:8000
```

4. Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## Usage

### Getting Started

1. **Browse Stocks** - Use the dropdown in the header to select different stocks
2. **View Charts** - Analyze price movements with candlestick charts
3. **Paper Trading** - Start with $100,000 virtual money
4. **Place Orders** - Click the BUY or SELL buttons and enter quantity
5. **Monitor Positions** - Track your positions in the trading panel
6. **Set Alerts** - Get notified when stocks enter buy/sell zones

### Paper Trading

The application starts in Paper Trading mode by default:
- Starting balance: $100,000
- No real money involved
- Practice trading strategies risk-free
- All features work identically to live trading

### Switching Between Timeframes

Click the timeframe buttons (1m, 5m, 15m, 1h, 1d) to change chart granularity.

### Technical Indicators

The chart includes:
- Moving Averages (SMA 20, 50, 200)
- Volume bars
- Real-time price updates

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login and get token
- `GET /api/auth/me` - Get current user

### Market Data
- `GET /api/market/quote/{symbol}` - Get real-time quote
- `GET /api/market/historical/{symbol}` - Get historical data
- `GET /api/market/search` - Search for symbols
- `GET /api/market/indicators/{symbol}` - Get technical indicators

### Trading
- `GET /api/trading/account` - Get account details
- `POST /api/trading/orders` - Place a new order
- `GET /api/trading/orders` - Get order history
- `DELETE /api/trading/orders/{id}` - Cancel an order

### Positions
- `GET /api/positions/` - Get all positions
- `GET /api/positions/{symbol}` - Get position for symbol

### Alerts
- `POST /api/alerts/` - Create an alert
- `GET /api/alerts/` - Get all alerts
- `PATCH /api/alerts/{id}/read` - Mark alert as read
- `DELETE /api/alerts/{id}` - Delete an alert

### WebSocket
- `ws://localhost:8000/ws/{client_id}` - WebSocket connection for real-time updates

## Development

### Running Tests

Backend:
```bash
cd backend
pytest
```

Frontend:
```bash
cd frontend
npm test
```

### Building for Production

Backend:
```bash
cd backend
# Use a production ASGI server
uvicorn main:app --host 0.0.0.0 --port 8000 --workers 4
```

Frontend:
```bash
cd frontend
npm run build
npm start
```

## Docker Deployment

Docker deployment is not currently configured. Run the backend and frontend separately as described in the setup instructions.

## Environment Variables

### Backend (.env)
- `DATABASE_URL` - SQLite database path (auto-configured)
- `SECRET_KEY` - JWT secret key (change in production)
- `ALGORITHM` - JWT algorithm (HS256)
- `ACCESS_TOKEN_EXPIRE_MINUTES` - Token expiration time

### Frontend (.env.local)
- `NEXT_PUBLIC_API_URL` - Backend API URL
- `NEXT_PUBLIC_WS_URL` - WebSocket URL

## Known Limitations

- Market data is delayed (using yfinance free tier)
- No live trading functionality (paper trading only)
- Limited to US stock markets
- WebSocket updates every 5 seconds

## Future Enhancements

- [ ] Real-time market data integration
- [ ] Advanced charting tools (drawing tools, more indicators)
- [ ] Backtesting engine
- [ ] Portfolio analytics
- [ ] Social trading features
- [ ] Mobile app
- [ ] Options trading
- [ ] Cryptocurrency support

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is licensed under the MIT License.

## Disclaimer

This application is for educational purposes only. Do not use this for actual trading without proper testing and risk management. Always consult with a financial advisor before making investment decisions.
