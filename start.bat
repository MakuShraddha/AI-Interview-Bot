NODE_COMMAND=npm
BACKEND_DIR=backend
FRONTEND_DIR=frontend
BACKEND_PORT=5000
FRONTEND_PORT=5173

echo "🚀 Starting AI Interviewer Bot..."
echo ""

echo "📦 Starting Backend Server..."
start cmd /k "cd %BACKEND_DIR% && %NODE_COMMAND% run dev"

timeout /t 3 /nobreak

echo "📦 Starting Frontend Server..."
start cmd /k "cd %FRONTEND_DIR% && %NODE_COMMAND% run dev"

echo ""
echo "✅ Servers started!"
echo ""
echo "📍 Open your browser to: http://localhost:%FRONTEND_PORT%"
echo ""
echo "Backend API: http://localhost:%BACKEND_PORT%"
echo ""
echo "Press Ctrl+C in each terminal to stop the servers"
