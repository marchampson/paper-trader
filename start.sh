#!/bin/bash

# Stock Trading Platform Startup Script
# This script starts both the backend and frontend servers

set -e  # Exit on error

echo "🚀 Starting Stock Trading Platform..."
echo ""

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Get the script directory
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
cd "$SCRIPT_DIR"

# Check if processes are already running
BACKEND_PID=$(lsof -ti:8000 2>/dev/null || echo "")
FRONTEND_PID=$(lsof -ti:3000 2>/dev/null || echo "")

if [ ! -z "$BACKEND_PID" ]; then
    echo -e "${YELLOW}⚠️  Backend already running on port 8000 (PID: $BACKEND_PID)${NC}"
    echo "   Kill it with: kill $BACKEND_PID"
fi

if [ ! -z "$FRONTEND_PID" ]; then
    echo -e "${YELLOW}⚠️  Frontend already running on port 3000 (PID: $FRONTEND_PID)${NC}"
    echo "   Kill it with: kill $FRONTEND_PID"
fi

if [ ! -z "$BACKEND_PID" ] || [ ! -z "$FRONTEND_PID" ]; then
    echo ""
    read -p "Continue anyway? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

echo ""

# Start Backend
echo -e "${BLUE}📦 Starting Backend Server...${NC}"
cd backend

# Check if venv exists
if [ ! -d "venv" ]; then
    echo -e "${YELLOW}⚠️  Virtual environment not found. Creating it...${NC}"
    python3 -m venv venv
    source venv/bin/activate
    pip install -r requirements.txt
else
    source venv/bin/activate
fi

# Check if .env exists
if [ ! -f ".env" ]; then
    echo -e "${YELLOW}⚠️  .env file not found. Copying from .env.example...${NC}"
    cp .env.example .env
fi

echo -e "${GREEN}✓ Backend environment activated${NC}"

# Start backend in background
python main.py > ../logs/backend.log 2>&1 &
BACKEND_PID=$!
echo -e "${GREEN}✓ Backend started (PID: $BACKEND_PID) on http://localhost:8000${NC}"

cd ..

# Start Frontend
echo ""
echo -e "${BLUE}🎨 Starting Frontend Server...${NC}"
cd frontend

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}⚠️  node_modules not found. Installing dependencies...${NC}"
    npm install
fi

# Check if .env.local exists
if [ ! -f ".env.local" ]; then
    echo -e "${YELLOW}⚠️  .env.local file not found. Copying from .env.local.example...${NC}"
    cp .env.local.example .env.local
fi

echo -e "${GREEN}✓ Frontend environment ready${NC}"

# Start frontend in background
npm run dev > ../logs/frontend.log 2>&1 &
FRONTEND_PID=$!
echo -e "${GREEN}✓ Frontend started (PID: $FRONTEND_PID) on http://localhost:3000${NC}"

cd ..

# Create logs directory if it doesn't exist
mkdir -p logs

# Save PIDs to a file for easy cleanup
echo $BACKEND_PID > .backend.pid
echo $FRONTEND_PID > .frontend.pid

echo ""
echo -e "${GREEN}✅ All services started successfully!${NC}"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo -e "  ${BLUE}Frontend:${NC}  http://localhost:3000"
echo -e "  ${BLUE}Backend:${NC}   http://localhost:8000"
echo -e "  ${BLUE}API Docs:${NC}  http://localhost:8000/docs"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "Logs are available in:"
echo "  - logs/backend.log"
echo "  - logs/frontend.log"
echo ""
echo "To stop all services, run:"
echo "  ./stop.sh"
echo ""
echo "Or manually kill processes:"
echo "  kill $BACKEND_PID $FRONTEND_PID"
echo ""
echo -e "${GREEN}Press Ctrl+C to view logs (services will continue running)${NC}"
echo ""

# Follow logs (optional - user can Ctrl+C to exit)
tail -f logs/backend.log logs/frontend.log
