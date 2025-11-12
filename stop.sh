#!/bin/bash

# Stock Trading Platform Stop Script
# This script stops both the backend and frontend servers

echo "🛑 Stopping Stock Trading Platform..."
echo ""

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Get the script directory
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
cd "$SCRIPT_DIR"

# Function to kill a process by PID
kill_process() {
    local pid=$1
    local name=$2

    if [ ! -z "$pid" ] && kill -0 $pid 2>/dev/null; then
        kill $pid
        echo -e "${GREEN}✓ Stopped $name (PID: $pid)${NC}"
        return 0
    else
        echo -e "${YELLOW}⚠️  $name process not found or already stopped${NC}"
        return 1
    fi
}

# Stop services from PID files
if [ -f ".backend.pid" ]; then
    BACKEND_PID=$(cat .backend.pid)
    kill_process $BACKEND_PID "Backend"
    rm .backend.pid
fi

if [ -f ".frontend.pid" ]; then
    FRONTEND_PID=$(cat .frontend.pid)
    kill_process $FRONTEND_PID "Frontend"
    rm .frontend.pid
fi

# Also check ports and kill any processes still running
BACKEND_PORT_PID=$(lsof -ti:8000 2>/dev/null || echo "")
if [ ! -z "$BACKEND_PORT_PID" ]; then
    echo -e "${YELLOW}Found process on port 8000, stopping...${NC}"
    kill $BACKEND_PORT_PID
    echo -e "${GREEN}✓ Stopped process on port 8000${NC}"
fi

FRONTEND_PORT_PID=$(lsof -ti:3000 2>/dev/null || echo "")
if [ ! -z "$FRONTEND_PORT_PID" ]; then
    echo -e "${YELLOW}Found process on port 3000, stopping...${NC}"
    kill $FRONTEND_PORT_PID
    echo -e "${GREEN}✓ Stopped process on port 3000${NC}"
fi

echo ""
echo -e "${GREEN}✅ All services stopped${NC}"
