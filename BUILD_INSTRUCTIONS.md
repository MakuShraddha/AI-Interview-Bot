# Build Instructions for AI Interviewer Bot

## 📋 Prerequisites Checklist

Before building, ensure you have:

- [ ] Node.js v16+ installed ([Download](https://nodejs.org/))
- [ ] OpenAI API Key ([Get here](https://platform.openai.com/api-keys))
- [ ] 2+ GB free disk space
- [ ] Internet connection
- [ ] VS Code or any code editor

## 🏗️ Step-by-Step Build Guide

### Phase 1: Backend Setup (10-15 minutes)

#### 1.1 Open Terminal in Backend Folder

```bash
cd "ai interviewer bot/backend"
```

#### 1.2 Install Dependencies

```bash
npm install
```

Expected output should show successful installation of packages like:
- express
- openai
- multer
- better-sqlite3
- pdfjs-dist

#### 1.3 Create Environment File

```bash
# Windows
copy .env.example .env

# Mac/Linux
cp .env.example .env
```

#### 1.4 Configure API Key

Open `backend/.env` in your editor and update:

```env
OPENAI_API_KEY=sk-YOUR_ACTUAL_KEY_HERE
PORT=5000
DATABASE_PATH=./data/interviews.db
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

**Getting your API key:**
1. Go to https://platform.openai.com/api-keys
2. Click "Create new secret key"
3. Copy the key (you won't see it again!)
4. Paste in .env file

#### 1.5 Initialize Database

```bash
npm run db:init
```

You should see: `✅ Database initialized successfully at: ./data/interviews.db`

#### 1.6 Test Backend

```bash
npm run dev
```

Expected output:
```
🚀 Server running on http://localhost:5000
📝 API ready for requests
```

**Success!** Keep this terminal open. Backend is ready on port 5000.

### Phase 2: Frontend Setup (10-15 minutes)

#### 2.1 Open NEW Terminal in Frontend Folder

```bash
cd "ai interviewer bot/frontend"
```

#### 2.2 Install Dependencies

```bash
npm install
```

This installs:
- React 18
- Vite
- TypeScript
- Axios
- UI dependencies

#### 2.3 Start Development Server

```bash
npm run dev
```

Expected output:
```
  ➜  Local:   http://localhost:5173/
  ➜  press h to show help
```

**Success!** Frontend is ready on port 5173.

## 🎉 You're Done!

Open your browser to: **http://localhost:5173**

You should see the AI Interviewer Bot interface!

## 🧪 Quick Test

1. **Upload Resume**
   - Click "Choose PDF file"
   - Select any PDF (even a blank one works for testing)
   - Click "Upload Resume"

2. **Start Interview**
   - Select interview type (e.g., "Coding")
   - Select difficulty (e.g., "Medium")
   - Click "Start Interview"

3. **Answer Question**
   - Type a detailed answer
   - Click "Submit Answer"
   - See AI feedback

## 🛠️ Development Commands

### Backend Commands
```bash
npm run dev          # Start development server with auto-reload
npm run build        # Build TypeScript to JavaScript
npm run start        # Run compiled version
npm run db:init      # Initialize database
```

### Frontend Commands
```bash
npm run dev          # Start Vite dev server
npm run build        # Build for production
npm run preview      # Preview production build
```

## 📦 Production Build

### Build Backend

```bash
cd backend
npm run build
```

Creates `dist/` folder with compiled JavaScript.

### Build Frontend

```bash
cd frontend
npm run build
```

Creates `dist/` folder with optimized production build.

## 🌐 Deployment

### Deploy to Heroku (Backend)

```bash
# Install Heroku CLI, then:
heroku login
heroku create your-app-name
git push heroku main
```

### Deploy to Vercel (Frontend)

```bash
npm install -g vercel
vercel
```

## ⚠️ Common Issues & Fixes

### Issue: "Cannot find module express"
**Solution:**
```bash
cd backend
rm -rf node_modules package-lock.json
npm install
```

### Issue: "Port 5000 already in use"
**Solution:** Change PORT in `.env` or kill the process:

```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Mac/Linux
lsof -i :5000
kill -9 <PID>
```

### Issue: "OpenAI API Key invalid"
**Solution:**
1. Verify key is correct (doesn't start with "sk-"? Get new one)
2. Check you have API credits
3. Ensure no extra spaces in .env

### Issue: "Module not found: better-sqlite3"
**Solution:**
```bash
cd backend
npm rebuild better-sqlite3
```

### Issue: Vite port 5173 in use
**Solution:** Vite will auto-increment to 5174, 5175, etc. Check terminal output for actual port.

## 📊 System Requirements

### Minimum
- Node.js 16+
- 512MB RAM
- 1GB storage

### Recommended
- Node.js 18+
- 2GB RAM
- 5GB storage
- SSD for better performance

## 🔍 Verify Setup

Check everything is working:

```bash
# Terminal 1 - Backend
curl http://localhost:5000/api/health

# Should return: {"status":"ok","timestamp":"..."}

# Terminal 2 - Frontend
# Open http://localhost:5173 in browser
# Should load the AI Interviewer Bot interface
```

## 📚 Next Steps

1. **Customize the App:**
   - Edit interview types in `frontend/src/components/InterviewSetup.tsx`
   - Modify question generation in `backend/src/utils/openai-service.ts`

2. **Add Features:**
   - Interview history dashboard
   - User authentication
   - Export reports as PDF
   - Email reports

3. **Scale the App:**
   - Add PostgreSQL for production
   - Implement user authentication
   - Deploy to cloud (AWS, Google Cloud, Azure)
   - Set up CI/CD pipeline

## 📞 Need Help?

1. Check the main README.md
2. Review backend/frontend .env configuration
3. Check terminal logs for error messages
4. Verify OpenAI API key validity
5. Ensure all ports are available

---

**Congratulations! Your AI Interviewer Bot is ready to go! 🚀**
