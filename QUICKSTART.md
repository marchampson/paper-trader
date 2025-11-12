# Quick Start Guide

Get the stock trading platform running in 5 minutes!

## Option 1: Quick Start (Development)

### Step 1: Backend Setup

```bash
# Navigate to backend directory
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On macOS/Linux:
source venv/bin/activate
# On Windows:
# venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Create .env file
cp .env.example .env

# Start the backend
python main.py
```

Backend will run on `http://localhost:8000`

### Step 2: Frontend Setup

Open a **new terminal** window:

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start the frontend
npm run dev
```

Frontend will run on `http://localhost:3000`

### Step 3: Open the Application

Open your browser and go to: **http://localhost:3000**

## Default Demo Mode

The application runs in **demo mode** by default:
- No database required initially
- $100,000 virtual starting balance
- All features available for testing

## First Steps

1. **Select a Stock** - Use the dropdown in the header (e.g., AAPL, MSFT, GOOGL)
2. **View the Chart** - Watch real-time candlestick charts
3. **Place a Trade**:
   - Click BUY or SELL button
   - Enter quantity (e.g., 10 shares)
   - Click "Place Trade"
4. **Monitor Your Position** - See P&L in the trading panel

## Troubleshooting

### Backend won't start
- Make sure Python 3.10+ is installed: `python --version`
- Check if port 8000 is available: `lsof -i :8000` (macOS/Linux)

### Frontend won't start
- Make sure Node.js 18+ is installed: `node --version`
- Clear node_modules: `rm -rf node_modules && npm install`

### Charts not loading
- Wait 10-15 seconds for yfinance to fetch data
- Try a different stock symbol
- Check browser console for errors (F12)

### WebSocket errors
- Make sure backend is running
- Check if port 8000 is accessible
- Disable browser extensions that might block WebSocket

## Need Help?

- Check the full [README.md](README.md) for detailed documentation
- Review the API documentation at `http://localhost:8000/docs`
- Check backend logs for error messages

## Next Steps

- Create an account (optional) to save your trading history
- Explore different stocks and timeframes
- Set up alerts for price targets
- Try different trading strategies

Happy Trading! 📈
