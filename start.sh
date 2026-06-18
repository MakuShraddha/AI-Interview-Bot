#!/bin/bash

# AI Interviewer Bot - Quick Start Script

BACKEND_PORT=5000
FRONTEND_PORT=5173

echo "🚀 Starting AI Interviewer Bot..."
echo ""

echo "📦 Starting Backend Server..."
cd backend
npm run dev &
BACKEND_PID=$!

sleep 3

cd ..
echo "📦 Starting Frontend Server..."
cd frontend
npm run dev &
FRONTEND_PID=$!

echo ""
echo "✅ Servers started!"
echo ""
echo "📍 Open your browser to: http://localhost:$FRONTEND_PORT"
echo ""
echo "Backend API: http://localhost:$BACKEND_PORT"
echo ""
echo "Press Ctrl+C to stop the servers"
echo ""

wait
