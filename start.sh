#!/bin/bash
# AJzworld MERN - Start Script
# Starts both backend and frontend dev servers

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "🚀 Starting AJzworld MERN Stack..."
echo ""

# Deleted local MongoDB block since we are using MongoDB Atlas

# Start backend
echo "▶ Starting backend (port 5000)..."
cd "$SCRIPT_DIR/server" && npm run dev &
BACKEND_PID=$!

sleep 2

# Start frontend
echo "▶ Starting frontend (port 5173)..."
cd "$SCRIPT_DIR/client" && npm run dev &
FRONTEND_PID=$!

echo ""
echo "✅ AJzworld running:"
echo "   Frontend: http://localhost:5173"
echo "   Backend:  http://localhost:5000"
echo "   API:      http://localhost:5000/api/health"
echo ""
echo "Press Ctrl+C to stop all services"

# Wait and forward signals
trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit 0" INT TERM
wait
