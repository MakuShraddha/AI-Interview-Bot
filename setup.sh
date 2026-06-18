#!/bin/bash

# AI Interviewer Bot - Complete Setup Script

echo "🚀 AI Interviewer Bot - Setup Script"
echo "===================================="
echo ""

# Check Node.js
echo "✓ Checking Node.js..."
if ! command -v node &> /dev/null; then
    echo "✗ Node.js not found. Please install Node.js from https://nodejs.org/"
    exit 1
fi
echo "✓ Node.js $(node --version) found"
echo ""

# Backend setup
echo "📦 Setting up Backend..."
cd backend
echo "✓ Installing backend dependencies..."
npm install
echo "✓ Initializing database..."
npm run db:init
cd ..
echo "✓ Backend ready!"
echo ""

# Frontend setup
echo "📦 Setting up Frontend..."
cd frontend
echo "✓ Installing frontend dependencies..."
npm install
cd ..
echo "✓ Frontend ready!"
echo ""

# Create .env if not exists
if [ ! -f backend/.env ]; then
    echo "📝 Creating .env file..."
    cp backend/.env.example backend/.env
    echo "⚠️  Please edit backend/.env and add your OpenAI API key"
fi

echo ""
echo "✅ Setup Complete!"
echo ""
echo "Next steps:"
echo "1. Edit backend/.env and add your OpenAI API key"
echo "2. Open two terminals:"
echo "   Terminal 1: cd backend && npm run dev"
echo "   Terminal 2: cd frontend && npm run dev"
echo "3. Open http://localhost:5173 in your browser"
echo ""
