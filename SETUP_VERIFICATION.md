# 🔍 AI Interviewer Bot - Setup Verification Checklist

Use this checklist to verify everything is installed and configured correctly.

## ✅ Pre-Installation Checklist

### System Requirements
- [ ] Windows 10+, macOS 10.15+, or Ubuntu 18.04+
- [ ] At least 2GB free disk space
- [ ] 2GB+ RAM available
- [ ] Stable internet connection

### Software Installation
- [ ] Node.js v16+ installed
  ```bash
  node --version  # Should show v16.0.0 or higher
  ```
- [ ] npm v7+ installed
  ```bash
  npm --version   # Should show v7.0.0 or higher
  ```
- [ ] Git installed (optional but recommended)
  ```bash
  git --version   # Should show version info
  ```

### Accounts & Keys
- [ ] OpenAI account created (https://openai.com)
- [ ] API key obtained from https://platform.openai.com/api-keys
- [ ] API key has sufficient credits ($5+ recommended)

---

## ✅ Backend Setup Checklist

### Installation
- [ ] Backend folder exists: `ai interviewer bot/backend`
- [ ] `package.json` file exists in backend
- [ ] `node_modules` folder created after `npm install`
- [ ] All dependencies installed (15+ packages)

### Configuration
- [ ] `.env` file exists in backend folder
- [ ] `.env` contains `OPENAI_API_KEY=sk-...`
- [ ] `.env` has `PORT=5000`
- [ ] `.env` has `NODE_ENV=development`
- [ ] `.env` file is in `.gitignore`

### Database
- [ ] `data/interviews.db` file exists
- [ ] Database initialized with `npm run db:init`
- [ ] All 5 tables created in database
- [ ] No database errors in console

### Server
- [ ] Backend starts with `npm run dev`
- [ ] Server runs on `http://localhost:5000`
- [ ] API health check works:
  ```bash
  curl http://localhost:5000/api/health
  ```
- [ ] Response shows: `{"status":"ok","timestamp":"..."}`
- [ ] No errors in console

---

## ✅ Frontend Setup Checklist

### Installation
- [ ] Frontend folder exists: `ai interviewer bot/frontend`
- [ ] `package.json` file exists in frontend
- [ ] `node_modules` folder created after `npm install`
- [ ] Vite and React installed
- [ ] TypeScript compiled successfully

### Server
- [ ] Frontend starts with `npm run dev`
- [ ] Dev server runs on `http://localhost:5173`
- [ ] Browser automatically opens (or manual open works)
- [ ] No compilation errors in terminal
- [ ] Page loads without errors

### UI Components
- [ ] All 4 pages load correctly:
  - [ ] Resume Upload page
  - [ ] Interview Setup page
  - [ ] Interview Session page
  - [ ] Report page
- [ ] All buttons are clickable
- [ ] All input fields work
- [ ] Styling displays correctly

---

## ✅ API Integration Checklist

### Resume Upload
- [ ] Can upload PDF file
- [ ] Resume data extracted correctly
- [ ] Skills identified properly
- [ ] Name and email parsed

### Interview Generation
- [ ] Can start interview
- [ ] First question appears
- [ ] Question is relevant to type/difficulty
- [ ] Question number displays correctly

### Answer Evaluation
- [ ] Can submit answers
- [ ] AI evaluation returns score
- [ ] Feedback is displayed
- [ ] Next question loads
- [ ] No API errors occur

### OpenAI Integration
- [ ] API key is valid (no auth errors)
- [ ] Model responds in <30 seconds
- [ ] Responses are relevant
- [ ] No rate limiting errors
- [ ] No "invalid API key" errors

---

## ✅ Data & Database Checklist

### Database Files
- [ ] `backend/data/interviews.db` exists
- [ ] Database file size > 50KB (after some interviews)
- [ ] All tables have data after interviews

### Resume Data
- [ ] Resume data stored in `resumes` table
- [ ] Skills stored as JSON array
- [ ] Multiple resumes can be stored
- [ ] Resume queries work correctly

### Interview Data
- [ ] Interview records in `interviews` table
- [ ] Questions stored in `questions` table
- [ ] Answers stored in `answers` table
- [ ] Reports generated in `interview_reports` table
- [ ] All relationships working correctly

---

## ✅ Performance Checklist

### Speed
- [ ] Backend starts in <5 seconds
- [ ] Frontend starts in <10 seconds
- [ ] Pages load in <2 seconds
- [ ] API responses in <3 seconds
- [ ] Resume upload completes in <10 seconds
- [ ] Question generation in <5 seconds
- [ ] Answer evaluation in <10 seconds

### Memory Usage
- [ ] Backend uses <300MB RAM
- [ ] Frontend uses <200MB RAM
- [ ] No memory leaks (check after long sessions)
- [ ] CPU usage minimal when idle

---

## ✅ Error Handling Checklist

### Validation
- [ ] Empty file upload prevented
- [ ] Invalid PDF rejected
- [ ] Empty answers not allowed
- [ ] Proper error messages shown

### Recovery
- [ ] Can retry failed uploads
- [ ] Can resume interrupted interviews
- [ ] Server gracefully handles errors
- [ ] No unhandled promise rejections

### Logging
- [ ] Backend logs in console
- [ ] Frontend console shows no errors
- [ ] API errors logged with details
- [ ] Database errors shown clearly

---

## ✅ Security Checklist

### Credentials
- [ ] API key in `.env` (not in code)
- [ ] `.env` in `.gitignore`
- [ ] No credentials in version control
- [ ] API key not exposed in console logs

### Data
- [ ] Data stored locally only
- [ ] No sensitive data in localStorage
- [ ] No data sent to unauthorized endpoints
- [ ] CORS properly configured

### Input
- [ ] File upload size limited
- [ ] File type validated (PDF only)
- [ ] Input sanitized before processing
- [ ] No SQL injection possible

---

## ✅ Browser Compatibility Checklist

Tested on:
- [ ] Chrome/Chromium latest
- [ ] Firefox latest
- [ ] Safari latest
- [ ] Edge latest
- [ ] Mobile browsers (if needed)

Features working:
- [ ] File upload
- [ ] Form submission
- [ ] Real-time updates
- [ ] Responsive design
- [ ] CSS styles applied

---

## ✅ File Integrity Checklist

### Backend Files
- [ ] All 12 backend files exist
- [ ] No syntax errors when built
- [ ] TypeScript compiles to JavaScript
- [ ] All imports resolve correctly
- [ ] No missing dependencies

### Frontend Files
- [ ] All 18 frontend files exist
- [ ] React components render
- [ ] CSS styles load correctly
- [ ] All images/assets load
- [ ] No broken imports

### Configuration Files
- [ ] package.json valid JSON
- [ ] tsconfig.json valid
- [ ] vite.config.ts valid
- [ ] .env.example readable
- [ ] .gitignore proper format

---

## ✅ Documentation Checklist

- [ ] README.md exists and readable
- [ ] QUICK_START.md exists and clear
- [ ] BUILD_INSTRUCTIONS.md detailed
- [ ] FEATURES.md complete
- [ ] PROJECT_SUMMARY.md comprehensive
- [ ] Code comments present where needed

---

## 🔧 Troubleshooting If Any Checkboxes Failed

### Backend Not Starting
```bash
# Clear and reinstall
cd backend
rm -rf node_modules package-lock.json
npm install
npm run db:init
npm run dev
```

### Frontend Not Starting
```bash
# Clear and reinstall
cd frontend
rm -rf node_modules package-lock.json
npm install
npm run dev
```

### API Errors
1. Verify OpenAI API key is correct
2. Check you have API credits available
3. Ensure no IP restrictions
4. Try a different question type

### Database Issues
```bash
# Reset database
cd backend
rm -rf data/
npm run db:init
```

### Port Conflicts
```bash
# Windows: Find and kill process on port 5000
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Mac/Linux: Find and kill process on port 5000
lsof -i :5000
kill -9 <PID>
```

---

## ✅ Final Verification Test

### Quick Test Sequence

1. **Start Backend**
   ```bash
   cd backend && npm run dev
   ```
   - Wait for "🚀 Server running" message

2. **Open New Terminal, Start Frontend**
   ```bash
   cd frontend && npm run dev
   ```
   - Wait for "Local: http://localhost:5173" message

3. **Open Browser**
   - Go to http://localhost:5173
   - Should see "AI Interviewer Bot" header

4. **Test Upload**
   - Click "Choose PDF file"
   - Select any PDF file
   - Click "Upload Resume"
   - Should show "✅ Resume uploaded successfully"

5. **Test Interview Setup**
   - Resume data should display
   - Select "Coding" interview type
   - Select "Medium" difficulty
   - Click "Start Interview"

6. **Test Question Generation**
   - Should show a question
   - Question counter should show "1/10"

7. **Test Answer Submission**
   - Type a test answer
   - Click "Submit Answer"
   - Should see AI evaluation with score
   - Should show feedback

8. **Test Report** (after 10 questions)
   - Should show comprehensive report
   - Should display statistics
   - Should have actionable feedback

---

## ✅ Sign-Off

All checks passed? **Congratulations! 🎉**

Your AI Interviewer Bot is fully functional and ready to use!

**Next Step**: Read QUICK_START.md or start using the app!

---

## 📞 If Anything Fails

1. Review the specific error message
2. Check BUILD_INSTRUCTIONS.md for detailed help
3. Verify prerequisites are installed
4. Ensure .env file is properly configured
5. Check that ports 5000 and 5173 are available
6. Verify OpenAI API key is valid

**Need more help?** Check the troubleshooting section in README.md
