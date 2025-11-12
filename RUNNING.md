# Running the Application

## Quick Start

### Start Everything
```bash
./start.sh
```

This will:
- Activate the Python virtual environment
- Start the backend server (FastAPI) on http://localhost:8000
- Start the frontend server (Next.js) on http://localhost:3000
- Create logs in the `logs/` directory

### Stop Everything
```bash
./stop.sh
```

This will gracefully stop both the backend and frontend servers.

## Manual Commands

### Start Backend Only
```bash
cd backend
source venv/bin/activate
python main.py
```

### Start Frontend Only
```bash
cd frontend
npm run dev
```

## Current Status

Check what's running:
```bash
# Check processes on ports
lsof -i :8000  # Backend
lsof -i :3000  # Frontend

# Or check by process name
ps aux | grep "python main.py"
ps aux | grep "next dev"
```

Kill specific port:
```bash
# Kill backend
kill $(lsof -ti:8000)

# Kill frontend
kill $(lsof -ti:3000)
```

## Access Points

Once running:
- **Frontend Application**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **API Documentation**: http://localhost:8000/docs
- **API Health Check**: http://localhost:8000/health

## Logs

Logs are stored in the `logs/` directory:
- `logs/backend.log` - Backend server logs
- `logs/frontend.log` - Frontend server logs

View logs in real-time:
```bash
tail -f logs/backend.log
tail -f logs/frontend.log
```

## Troubleshooting

### Port Already in Use
If you get "port already in use" errors:
```bash
# Check what's using the port
lsof -i :8000
lsof -i :3000

# Kill the process
kill <PID>

# Or use the stop script
./stop.sh
```

### Virtual Environment Issues
If the virtual environment has issues:
```bash
cd backend
rm -rf venv
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

### Frontend Dependencies Issues
If npm dependencies have issues:
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
```

## Development Notes

- Backend runs with auto-reload enabled (changes restart the server)
- Frontend runs with hot module replacement (changes update instantly)
- Database file is stored at `backend/financials.db` (SQLite)
