@echo off
REM AI Interviewer Bot - Complete Setup Script for Windows

echo.
echo 🚀 AI Interviewer Bot - Setup Script
echo ====================================
echo.

REM Check Node.js
echo Checking Node.js...
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ✗ Node.js not found. Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

for /f "tokens=*" %%i in ('node --version') do set NODE_VERSION=%%i
echo ✓ Node.js %NODE_VERSION% found
echo.

REM Backend setup
echo 📦 Setting up Backend...
cd backend
echo ✓ Installing backend dependencies...
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo ✗ Backend setup failed
    cd ..
    pause
    exit /b 1
)
echo ✓ Initializing database...
call npm run db:init
cd ..
echo ✓ Backend ready!
echo.

REM Frontend setup
echo 📦 Setting up Frontend...
cd frontend
echo ✓ Installing frontend dependencies...
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo ✗ Frontend setup failed
    cd ..
    pause
    exit /b 1
)
cd ..
echo ✓ Frontend ready!
echo.

REM Create .env if not exists
if not exist "backend\.env" (
    echo 📝 Creating .env file...
    copy backend\.env.example backend\.env
    echo ⚠️  Please edit backend\.env and add your OpenAI API key
)

echo.
echo ✅ Setup Complete!
echo.
echo Next steps:
echo 1. Edit backend\.env and add your OpenAI API key
echo 2. Open two terminals:
echo    Terminal 1: cd backend ^&^& npm run dev
echo    Terminal 2: cd frontend ^&^& npm run dev
echo 3. Open http://localhost:5173 in your browser
echo.
pause
