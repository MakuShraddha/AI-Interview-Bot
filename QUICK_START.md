# 🚀 QUICK START GUIDE - AI Interviewer Bot

**Time to Launch: 5-10 minutes**

## ⚡ The Fastest Way to Get Started

### Step 1: Get Your OpenAI API Key (2 minutes)
1. Go to https://platform.openai.com/api-keys
2. Sign up / Log in
3. Click "Create new secret key"
4. Copy the key (save it somewhere safe!)
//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
### Step 2: Setup Backend (2 minutes)

Open PowerShell/Command Prompt:

```bash
cd "C:\Users\DELL\OneDrive\Desktop\ai interviewer bot"
cd backend
npm install
```

Then create `.env` file:
- Copy `backend\.env.example` to `backend\.env`
- Open `backend\.env`
- Replace `your_openai_api_key_here` with your actual key

Initialize database:
```bash
npm run db:init
```

Start backend:
```bash
npm run dev
```

**✅ Backend is ready when you see:**
```
🚀 Server running on http://localhost:5000
```

### Step 3: Setup Frontend (2 minutes)

Open a **NEW** PowerShell/Command Prompt window:

```bash
cd "C:\Users\DELL\OneDrive\Desktop\ai interviewer bot"
cd frontend
npm install
npm run dev
```

**✅ Frontend is ready when you see:**
```
Local:   http://localhost:5173/
```

### Step 4: Open in Browser

Click: http://localhost:5173/

**That's it! You're done! 🎉**

## 📖 What to Do Next

### Your First Interview:
1. **Upload Resume**: Click "Choose PDF file" → Select any PDF → Upload
2. **Configure**: Choose interview type & difficulty
3. **Answer Questions**: Type detailed answers
4. **Get Feedback**: See AI evaluation & scores
5. **View Report**: Check your performance

## 🎓 Interview Types

| Type | Best For |
|------|----------|
| 💻 Coding | Algorithm & data structure practice |
| 📚 Theory | Conceptual knowledge assessment |
| 🤝 Behavioral | Soft skills & experience stories |
| 🏗️ System Design | Architecture & scalability |
| 💡 Concept-Based | Deep topic expertise |

## 📊 Difficulty Levels

- **Easy**: Fundamentals, basic questions
- **Medium**: Real-world scenarios (RECOMMENDED)
- **Hard**: Complex problems, optimization

## 🆘 Quick Troubleshooting

| Problem | Solution |
|---------|----------|
| "npm command not found" | Install Node.js from https://nodejs.org/ |
| "Port 5000 in use" | Change PORT in backend/.env |
| "Port 5173 in use" | Vite will auto-increment, check terminal |
| "API key error" | Get new key from https://platform.openai.com/api-keys |
| "Cannot upload PDF" | Ensure PDF is readable text (not image) |

## 🎯 Key Features

✅ Resume-based question generation
✅ 5 interview types with 3 difficulty levels
✅ AI-powered answer evaluation
✅ Real-time feedback on strengths & improvements
✅ Comprehensive performance reports
✅ Interview history tracking
✅ Beautiful, modern UI
✅ Works offline (except AI evaluation)

## 💡 Pro Tips

1. **Better Answers**: Explain your thinking, mention edge cases, ask follow-ups
2. **Real Practice**: Set a timer for 5 mins per question like real interviews
3. **Review Feedback**: Read the AI feedback carefully and improve
4. **Try Different Types**: Each interview type tests different skills
5. **Progressive Difficulty**: Start with Easy, then Medium, then Hard

## 📁 File Structure

```
backend/     ← Server, AI integration, database
frontend/    ← User interface, components
README.md    ← Full documentation
BUILD_INSTRUCTIONS.md ← Detailed setup guide
```

## 🔧 Terminal Commands Cheat Sheet

```bash
# Backend
npm run dev              # Start development server
npm run build            # Compile TypeScript
npm run db:init          # Setup database

# Frontend
npm run dev              # Start dev server
npm run build            # Build for production
npm run preview          # Preview production build
```

## 🌟 Features to Explore

- **Custom Resume Parsing**: Automatically extracts skills
- **Dynamic Questions**: Different questions each time
- **Smart Evaluation**: GPT-4 evaluates like a real interviewer
- **Performance Metrics**: Track improvement over time
- **Detailed Reports**: Actionable feedback for improvement

## 📝 Example Workflow

```
1. Upload Resume
   ↓
2. Select "Coding" + "Medium" Difficulty
   ↓
3. Get a coding question about data structures
   ↓
4. Write your solution (10 mins)
   ↓
5. Submit and get instant feedback
   ↓
6. See score (0-100) and improvement areas
   ↓
7. Click "Next Question" for more practice
   ↓
8. After 10 questions, view full report
```

## 🚀 Production Deployment (Advanced)

When ready to deploy:

```bash
# Build for production
cd backend && npm run build
cd frontend && npm run build

# Deploy to:
# - Backend: Heroku, AWS, Google Cloud, Azure
# - Frontend: Vercel, Netlify, AWS S3
```

## 📞 Still Need Help?

1. Read [README.md](README.md) for detailed docs
2. Check [BUILD_INSTRUCTIONS.md](BUILD_INSTRUCTIONS.md) for advanced setup
3. Review error messages in terminal
4. Verify .env file configuration
5. Check OpenAI API key validity

---

## ✨ You're All Set!

Your AI Interview Coach is ready to help you ace your interviews! 🎯

**Happy Interviewing! 🚀**

For any issues, check the troubleshooting section in the full documentation.
