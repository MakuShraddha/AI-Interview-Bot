# 🎨 AI Interviewer Bot - Customization Guide

A guide to modify and customize the AI Interviewer Bot to your specific needs.

## 📝 Table of Contents

1. [Adding New Interview Types](#adding-new-interview-types)
2. [Modifying Difficulty Levels](#modifying-difficulty-levels)
3. [Customizing Questions](#customizing-questions)
4. [Styling & UI Customization](#styling--ui-customization)
5. [Changing Interview Settings](#changing-interview-settings)
6. [Database Customization](#database-customization)
7. [API Modifications](#api-modifications)

---

## 🆕 Adding New Interview Types

### Step 1: Update Question Generation

Edit `backend/src/utils/openai-service.ts`:

```typescript
// Find INTERVIEW_PROMPTS and add your new type:
const INTERVIEW_PROMPTS = {
  coding: { /* ... */ },
  theory: { /* ... */ },
  behavioral: { /* ... */ },
  systemdesign: { /* ... */ },
  conceptbased: { /* ... */ },
  // ADD YOUR NEW TYPE HERE:
  datastructures: {
    easy: "Generate an easy data structures question about {topic}.",
    medium: "Generate a medium data structures question about {topic}.",
    hard: "Generate a hard data structures question about {topic}."
  }
};

// Also update TOPICS:
const TOPICS = {
  // ... existing topics ...
  datastructures: ['arrays', 'linked lists', 'trees', 'graphs', 'heaps', 'hash tables']
};
```

### Step 2: Update Frontend

Edit `frontend/src/components/InterviewSetup.tsx`:

```typescript
// Find interviewTypes array and add:
const interviewTypes = [
  // ... existing types ...
  {
    id: 'datastructures',
    title: '📊 Data Structures',
    description: 'Master data structure implementation and optimization'
  }
];

// Update the InterviewConfig type:
export type InterviewType = 'coding' | 'theory' | 'behavioral' | 'systemdesign' | 'conceptbased' | 'datastructures';
```

### Step 3: Update API Types

Edit `backend/src/routes/interview.ts` - it automatically works with the new type!

---

## 🎚️ Modifying Difficulty Levels

### Change Number of Levels

Edit `frontend/src/components/InterviewSetup.tsx`:

```typescript
const difficulties = [
  { id: 'beginner', label: 'Beginner', color: '#51cf66' },
  { id: 'intermediate', label: 'Intermediate', color: '#ffd43b' },
  { id: 'advanced', label: 'Advanced', color: '#ff6b6b' },
  { id: 'expert', label: 'Expert', color: '#b197fc' }  // NEW
];

// Update the type:
export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced' | 'expert';
```

### Update Backend Prompts

Edit `backend/src/utils/openai-service.ts`:

```typescript
const INTERVIEW_PROMPTS = {
  coding: {
    beginner: "Generate a beginner...",
    intermediate: "Generate an intermediate...",
    advanced: "Generate an advanced...",
    expert: "Generate an expert..."  // NEW
  },
  // ... etc for other types
};
```

---

## ❓ Customizing Questions

### Change Number of Questions per Interview

Edit `backend/src/routes/interview.ts`:

```typescript
// Find this line:
if (count < 10) {  // Change 10 to your number
  // Generate next question
}

// And in InterviewSetup.tsx:
totalQuestions: 10  // Change to your number
```

### Customize Question Topics

Edit `backend/src/utils/openai-service.ts`:

```typescript
const TOPICS = {
  coding: [
    'arrays',
    'strings',
    'linked lists',
    // ADD YOUR TOPICS HERE:
    'custom_topic_1',
    'custom_topic_2'
  ]
};
```

### Change Question Generation Behavior

Edit `backend/src/utils/openai-service.ts` in `generateQuestion()`:

```typescript
export async function generateQuestion(
  interviewType: string,
  difficulty: string,
  skills: string[],
  previousQuestions: string[] = []
) {
  // Customize skill selection:
  const skill = skills[Math.floor(Math.random() * skills.length)] || 'general';
  
  // Customize topic selection logic:
  const topic = topicList[Math.floor(Math.random() * topicList.length)];
  
  // Customize temperature (0-1, higher = more creative):
  temperature: 0.8  // Increase for more variety
  
  // Customize max tokens (response length):
  max_tokens: 700  // Increase for longer questions
}
```

---

## 🎨 Styling & UI Customization

### Change Color Scheme

Edit `frontend/src/components/*.css` files:

```css
/* Change from purple/blue gradient to your colors */

/* Old */
background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);

/* New - Examples */
background: linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%); /* Red */
background: linear-gradient(135deg, #51cf66 0%, #37b24d 100%); /* Green */
background: linear-gradient(135deg, #ffd43b 0%, #fab005 100%); /* Yellow */
```

### Customize Logo/Header

Edit `frontend/src/App.tsx`:

```typescript
export default function App() {
  return (
    <div className="app">
      <header className="app-header">
        {/* Change these */}
        <h1>🤖 AI Interviewer Bot</h1>
        <p>Custom subtitle here</p>
      </header>
      {/* ... */}
    </div>
  );
}
```

### Modify Button Styles

Edit the relevant `.css` file:

```css
.submit-btn {
  padding: 15px 30px;        /* Change padding */
  font-size: 16px;           /* Change font size */
  border-radius: 8px;        /* Change corner radius */
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  /* Or use solid color: background: #667eea; */
}
```

### Change Font

Edit `frontend/src/index.css`:

```css
:root {
  font-family: 'Your Font', sans-serif;  /* Change here */
}
```

---

## ⚙️ Changing Interview Settings

### Adjust Evaluation Sensitivity

Edit `backend/src/utils/openai-service.ts` in `evaluateAnswer()`:

```typescript
const message = await openai.chat.completions.create({
  temperature: 0.5,    // Lower = stricter evaluation (0-1)
  max_tokens: 800,     // Response length
  // ... other params
});
```

### Change Answer Feedback Format

Edit `backend/src/utils/openai-service.ts`:

```typescript
const prompt = `
You are an expert interviewer evaluating a ${difficulty} ${interviewType} interview answer.

Question: ${question}
User's Answer: ${userAnswer}

Please evaluate and provide:
1. A score from 0-100
2. Whether correct (true/false)
3. Feedback
4. Strengths
5. Improvements

// CUSTOMIZE ABOVE PROMPT FOR YOUR NEEDS

Return response in JSON format:
{
  "isCorrect": boolean,
  "score": number,
  "feedback": "string",
  "strengths": ["string"],
  "improvements": ["string"]
}`;
```

### Modify Time Tracking

Edit `frontend/src/components/InterviewSession.tsx`:

```typescript
// Change update interval (currently 1000ms = 1 second):
setInterval(() => {
  setElapsedTime(Math.floor((Date.now() - startTime) / 1000));
}, 1000);  // Change this value

// Or remove time display entirely by commenting out the timer section
```

---

## 💾 Database Customization

### Add New Fields to Resume

Edit `backend/src/db/init.ts`:

```sql
CREATE TABLE IF NOT EXISTS resumes (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  skills TEXT,
  experience TEXT,
  education TEXT,
  raw_text TEXT,
  -- ADD NEW FIELDS HERE:
  linkedin_url TEXT,
  github_url TEXT,
  years_experience INTEGER,
  current_role TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Add New Interview Metrics

Edit `backend/src/db/init.ts`:

```sql
CREATE TABLE IF NOT EXISTS interviews (
  id TEXT PRIMARY KEY,
  resume_id TEXT NOT NULL,
  interview_type TEXT NOT NULL,
  difficulty TEXT NOT NULL,
  status TEXT DEFAULT 'in_progress',
  score REAL,
  total_questions INTEGER DEFAULT 0,
  correct_answers INTEGER DEFAULT 0,
  -- ADD NEW FIELDS:
  time_spent INTEGER,  -- in seconds
  completion_percentage REAL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMP,
  FOREIGN KEY (resume_id) REFERENCES resumes(id)
);
```

### Then run:
```bash
npm run db:init
```

---

## 🔌 API Modifications

### Add New API Endpoint

Create new file `backend/src/routes/custom.ts`:

```typescript
import { Router, Request, Response } from 'express';
import { getDatabase } from '../db/connection.js';

const router = Router();

router.get('/custom', (req: Request, res: Response) => {
  try {
    const db = getDatabase();
    // Your custom logic here
    res.json({ message: 'Custom endpoint working' });
  } catch (error) {
    res.status(500).json({ error: 'Failed' });
  }
});

export default router;
```

Then register in `backend/src/index.ts`:

```typescript
import customRoutes from './routes/custom.js';

// ... 
app.use('/api/custom', customRoutes);
```

### Modify Existing Endpoint

Edit the relevant file in `backend/src/routes/`:

```typescript
// Example: Modify resume upload endpoint
router.post('/upload', upload.single('resume'), async (req: Request, res: Response) => {
  try {
    // Add custom validation:
    if (req.file!.size > 10 * 1024 * 1024) {
      return res.status(400).json({ error: 'File too large' });
    }
    
    // Existing code...
  } catch (error) {
    // Custom error handling
  }
});
```

---

## 📊 Advanced Customizations

### Implement User Authentication

1. Install `jsonwebtoken` and `bcryptjs` in backend
2. Add `users` table to database
3. Create auth routes in `backend/src/routes/auth.ts`
4. Add middleware to verify tokens
5. Link interviews to users (add `user_id` to interviews table)

### Add Interview Scheduling

1. Create `schedules` table
2. Add schedule routes
3. Integrate with calendar API (Google Calendar, Outlook)
4. Send reminders via email

### Implement Export Features

In `backend/src/routes/history.ts`:

```typescript
router.get('/:interviewId/export/pdf', (req: Request, res: Response) => {
  // Use pdf-lib or similar to generate PDF
  // Include report, scores, feedback
});

router.get('/:interviewId/export/json', (req: Request, res: Response) => {
  // Export all interview data as JSON
});
```

### Add Real-time Updates

Replace HTTP with WebSocket:

```typescript
import { Server } from 'socket.io';

const io = new Server(httpServer, {
  cors: { origin: process.env.CLIENT_URL }
});

io.on('connection', (socket) => {
  // Handle real-time communication
  socket.on('answer_submitted', (data) => {
    // Broadcast to other users
    io.emit('answer_evaluated', evaluation);
  });
});
```

---

## 🔒 Security Customizations

### Add Rate Limiting

```typescript
import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,  // 15 minutes
  max: 100  // limit each IP to 100 requests per windowMs
});

app.use('/api/', limiter);
```

### Add Input Validation

```typescript
import { body, validationResult } from 'express-validator';

router.post('/answer', [
  body('userAnswer').trim().isLength({ min: 10, max: 5000 })
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  // Process answer
});
```

---

## 🧪 Testing Your Customizations

### Backend Testing

Create `backend/test.ts`:

```typescript
import axios from 'axios';

async function testAPI() {
  try {
    const health = await axios.get('http://localhost:5000/api/health');
    console.log('✅ API health:', health.data);
    
    // Add more tests
  } catch (error) {
    console.error('❌ API error:', error);
  }
}

testAPI();
```

Run with: `npx ts-node test.ts`

### Frontend Testing

Check browser console (F12) for errors and test components interactively.

---

## 📚 Best Practices

1. **Always backup** before major changes
2. **Test locally** before deploying
3. **Use version control** (Git) to track changes
4. **Document changes** in comments
5. **Keep API backward compatible** when possible
6. **Validate user input** everywhere
7. **Handle errors gracefully**
8. **Test on multiple browsers**

---

## 🔄 Deployment After Customization

### Build and Deploy Backend

```bash
cd backend
npm run build
# Deploy dist/ folder to your hosting
```

### Build and Deploy Frontend

```bash
cd frontend
npm run build
# Deploy dist/ folder to your hosting
```

---

## 📞 Need More Help?

- Review the code comments
- Check package documentation
- Read BUILD_INSTRUCTIONS.md
- Visit OpenAI documentation for API details
- Check React/Express/TypeScript docs

---

**Happy Customizing! 🚀**
