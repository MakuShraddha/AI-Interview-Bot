# AI Interviewer Bot

A comprehensive, AI-powered interview preparation platform that generates dynamic interview questions based on your resume, difficulty level, and interview type.

## 🎯 Features

### Core Features
- **Resume Upload**: Upload and parse PDF resumes
- **Dynamic Question Generation**: AI-generated questions tailored to your skills and experience
- **Multiple Interview Types**:
  - 💻 Coding Interviews
  - 📚 Theory & Concepts
  - 🤝 Behavioral Interviews
  - 🏗️ System Design
  - 💡 Concept-Based Questions
- **Difficulty Levels**: Easy, Medium, Hard
- **AI-Powered Evaluation**: GPT-4 evaluates your answers with detailed feedback
- **Performance Reports**: Comprehensive analysis with strengths and improvement areas
- **Interview History**: Track all past interviews and progress

### Advanced Features
- Real-time answer evaluation with scoring
- Detailed feedback on each answer
- Customized follow-up suggestions
- Progress tracking and statistics
- Beautiful, responsive UI
- Secure data storage with SQLite

## 🛠️ Tech Stack

**Backend:**
- Node.js + Express
- TypeScript
- OpenAI GPT-4 API
- SQLite3 (better-sqlite3)
- PDF parsing (pdfjs-dist)

**Frontend:**
- React 18 + TypeScript
- Vite (lightning-fast build)
- Axios for API calls
- CSS3 with responsive design

## 📋 Prerequisites

Before you start, make sure you have:
- **Node.js** (v16 or higher) - [Download](https://nodejs.org/)
- **npm** (comes with Node.js)
- **OpenAI API Key** - [Get one here](https://platform.openai.com/api-keys)
- **Git** (optional, for version control)

## ⚡ Quick Start (5 Minutes)

### Step 1: Clone/Setup the Project

```bash
# Navigate to the project folder
cd "ai interviewer bot"
```

### Step 2: Backend Setup

```bash
# Go to backend directory
cd backend

# Install dependencies
npm install

# Create .env file
copy .env.example .env

# Edit .env and add your OpenAI API key
# Open .env in your text editor and replace:
# OPENAI_API_KEY=your_actual_openai_api_key_here
```

**Get your OpenAI API Key:**
1. Go to https://platform.openai.com/api-keys
2. Create a new secret key
3. Copy it and paste in `.env`

### Step 3: Initialize Database

```bash
# Still in the backend folder
npm run db:init
```

### Step 4: Start Backend Server

```bash
# In backend folder
npm run dev
```

You should see:
```
🚀 Server running on http://localhost:5000
📝 API ready for requests
```

### Step 5: Frontend Setup (Open NEW Terminal)

```bash
# Go back to project root, then to frontend
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

You should see:
```
  ➜  Local:   http://localhost:5173/
```

### Step 6: Open in Browser

Click the link or go to: **http://localhost:5173**

## 🚀 Usage

1. **Upload Resume**: Click "Choose PDF file" and select your resume
2. **Configure Interview**: Choose interview type and difficulty level
3. **Answer Questions**: Read each question carefully and provide detailed answers
4. **Get Feedback**: Receive instant AI-powered evaluation
5. **View Report**: Get comprehensive analysis with recommendations

## 📁 Project Structure

```
ai interviewer bot/
├── backend/
│   ├── src/
│   │   ├── index.ts              # Main server file
│   │   ├── db/
│   │   │   ├── init.ts           # Database initialization
│   │   │   └── connection.ts     # Database connection
│   │   ├── routes/
│   │   │   ├── resume.ts         # Resume upload/parsing
│   │   │   ├── interview.ts      # Interview flow
│   │   │   └── history.ts        # Interview history
│   │   └── utils/
│   │       ├── resume-parser.ts  # PDF parsing logic
│   │       └── openai-service.ts # AI integration
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ResumeUpload.tsx      # Resume upload component
│   │   │   ├── InterviewSetup.tsx    # Interview configuration
│   │   │   ├── InterviewSession.tsx  # Interview interface
│   │   │   └── InterviewReport.tsx   # Results & feedback
│   │   ├── App.tsx                   # Main app component
│   │   ├── main.tsx                  # Entry point
│   │   └── index.css                 # Global styles
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
│
└── README.md
```

## 🔧 Configuration

### Backend Configuration (.env)

```env
PORT=5000                                    # Server port
OPENAI_API_KEY=sk-...                       # Your OpenAI API key
DATABASE_PATH=./data/interviews.db          # Database file location
NODE_ENV=development                        # Environment
CLIENT_URL=http://localhost:5173            # Frontend URL
```

## 📊 API Endpoints

### Resume Management
- `POST /api/resume/upload` - Upload and parse resume
- `GET /api/resume/:resumeId` - Get resume details
- `GET /api/resume` - List all resumes

### Interview Flow
- `POST /api/interview/start` - Start new interview
- `POST /api/interview/answer` - Submit answer and get next question
- `GET /api/interview/:interviewId/progress` - Get interview progress

### History & Reports
- `GET /api/history` - Get all interviews
- `GET /api/history/resume/:resumeId` - Get interviews for a resume
- `GET /api/history/:interviewId/details` - Get interview details
- `GET /api/history/:interviewId/report` - Generate report

## 🎓 Interview Types Explained

### 💻 Coding Interview
- Algorithm and data structure problems
- Code optimization questions
- System implementation tasks

### 📚 Theory Interview
- Conceptual questions
- Best practices
- Design patterns
- Technical principles

### 🤝 Behavioral Interview
- Experience-based questions
- Problem-solving stories
- Team collaboration
- Leadership experiences

### 🏗️ System Design
- Scalability questions
- Database design
- API architecture
- Microservices design

### 💡 Concept-Based
- Deep dives into specific topics
- Advanced concepts
- Edge cases
- Trade-offs

## 🎯 Difficulty Levels

- **Easy**: Fundamental concepts, basic implementation
- **Medium**: Real-world scenarios, moderate complexity
- **Hard**: Complex problems, optimization, edge cases

## 🔒 Data & Privacy

- All data is stored locally in SQLite
- No data is sent to OpenAI except for question generation and evaluation
- Interview history is stored in `backend/data/interviews.db`
- You can delete this file to reset all data

## 🐛 Troubleshooting

### "Cannot find module" errors
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Port already in use
```bash
# Kill process on port 5000 (backend)
# Or change PORT in .env

# Kill process on port 5173 (frontend)
# Or Vite will auto-increment to 5174
```

### OpenAI API errors
- Verify your API key is correct
- Check you have sufficient credits
- Ensure your API key has access to GPT-4

### Resume not parsing correctly
- Ensure PDF is readable text (not scanned image)
- Try a different PDF reader to verify
- Check backend logs for detailed error

## 📈 Future Enhancements

- [ ] Interview live with video call
- [ ] Multi-language support
- [ ] Custom question sets
- [ ] Team/company mode
- [ ] Question difficulty auto-adjustment
- [ ] Mobile app
- [ ] Integration with job descriptions
- [ ] Real interview matching
- [ ] Speech-to-text answers
- [ ] Peer review system

## 📞 Support

If you encounter issues:
1. Check troubleshooting section
2. Review backend logs
3. Verify all prerequisites are installed
4. Ensure .env file is properly configured

## 📝 License

MIT License - Free to use and modify

## 🙏 Acknowledgments

- Built with OpenAI GPT-4
- UI inspired by modern interview platforms
- Community feedback and contributions

---

**Happy Interviewing! 🚀**

For updates and more projects, follow the development process.
