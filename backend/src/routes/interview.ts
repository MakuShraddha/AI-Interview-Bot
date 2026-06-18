import { Router, Request, Response } from 'express';
import { getDatabase } from '../db/connection.js';
import { generateQuestion, evaluateAnswer } from '../utils/openai-service.js';

const router = Router();

function generateId(prefix: string) {
  return prefix + '_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

function safeJsonArray(value: string | null | undefined): string[] {
  try {
    const parsed = JSON.parse(value || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function extractResumeKeywords(rawText: string | null | undefined): string[] {
  const stopWords = new Set([
    'resume', 'unknown', 'email', 'phone', 'address', 'linkedin', 'github',
    'the', 'and', 'with', 'from', 'that', 'this', 'have', 'your', 'about'
  ]);

  return [...new Set(
    String(rawText || '')
      .toLowerCase()
      .replace(/resume\s*:\s*unknown/gi, ' ')
      .match(/[a-z][a-z0-9+#.-]{2,}/g) || []
  )]
    .filter(word => !stopWords.has(word) && !/^\d+$/.test(word))
    .slice(0, 20);
}

function getQuestionKeywords(resume: any): string[] {
  const skills = safeJsonArray(resume?.skills);
  const keywords = extractResumeKeywords(resume?.raw_text);
  const combined = [...skills, ...keywords]
    .map(item => String(item || '').replace(/^resume\s*:\s*/i, '').trim())
    .filter(item => item && !/^unknown$/i.test(item));

  return [...new Set(combined)].slice(0, 20);
}

// Helper functions for async database operations
function dbRun(db: any, sql: string, params: any[] = []): Promise<void> {
  return new Promise((resolve, reject) => {
    db.run(sql, params, (err: any) => {
      if (err) reject(err);
      else resolve();
    });
  });
}

function dbGet(db: any, sql: string, params: any[] = []): Promise<any> {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err: any, row: any) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

function dbAll(db: any, sql: string, params: any[] = []): Promise<any[]> {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err: any, rows: any) => {
      if (err) reject(err);
      else resolve(rows || []);
    });
  });
}

// Start new interview
router.post('/start', async (req: Request, res: Response) => {
  try {
    const { resumeId, interviewType, difficulty } = req.body;

    if (!resumeId || !interviewType || !difficulty) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const db = getDatabase();
    const resume = await dbGet(
      db,
      'SELECT skills, raw_text FROM resumes WHERE id = ?',
      [resumeId]
    );

    if (!resume) {
      return res.status(404).json({ error: 'Resume not found' });
    }

    const interviewId = generateId('int');
    const skills = getQuestionKeywords(resume);

    await dbRun(
      db,
      `INSERT INTO interviews (id, resume_id, interview_type, difficulty, status)
       VALUES (?, ?, ?, ?, 'in_progress')`,
      [interviewId, resumeId, interviewType, difficulty]
    );

    // Generate first question
    const question = await generateQuestion(interviewType, difficulty, skills);
    const questionId = generateId('q');

    await dbRun(
      db,
      `INSERT INTO questions (id, interview_id, question_text, question_number, category, difficulty)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [questionId, interviewId, question.question, 1, question.category, difficulty]
    );

    res.json({
      success: true,
      interviewId,
      questionId,
      question: question.question,
      questionNumber: 1,
      totalQuestions: 10
    });
  } catch (error) {
    console.error('Interview start error:', error);
    res.status(500).json({ error: 'Failed to start interview', details: String(error) });
  }
});

// Submit answer and get next question
router.post('/answer', async (req: Request, res: Response) => {
  try {
    const { interviewId, questionId, userAnswer } = req.body;

    if (!interviewId || !questionId || !userAnswer) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const db = getDatabase();

    // Get question details
    const question = await dbGet(
      db,
      `SELECT question_text, difficulty, category FROM questions WHERE id = ?`,
      [questionId]
    );

    if (!question) {
      return res.status(404).json({ error: 'Question not found' });
    }

    // Get interview details
    const interview = await dbGet(
      db,
      `SELECT interview_type FROM interviews WHERE id = ?`,
      [interviewId]
    );

    if (!interview) {
      return res.status(404).json({ error: 'Interview not found' });
    }

    // Evaluate answer
    const evaluation = await evaluateAnswer(
      question.question_text,
      userAnswer,
      interview.interview_type,
      question.difficulty
    );

    // Store answer
    const answerId = generateId('ans');
    await dbRun(
      db,
      `INSERT INTO answers (id, question_id, user_answer, is_correct, score, feedback, ai_evaluation)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        answerId,
        questionId,
        userAnswer,
        evaluation.isCorrect ? 1 : 0,
        evaluation.score,
        evaluation.feedback,
        JSON.stringify(evaluation)
      ]
    );

    // Get question count
    const countRow = await dbGet(
      db,
      `SELECT COUNT(*) as count FROM questions WHERE interview_id = ?`,
      [interviewId]
    );
    const count = countRow?.count || 0;

    let nextQuestion = null;
    let nextQuestionId = null;
    let isComplete = false;

    // Generate next question if less than 10
    if (count < 10) {
      const resumeData = await dbGet(
        db,
        `SELECT r.skills, r.raw_text FROM resumes r
         JOIN interviews i ON r.id = i.resume_id
         WHERE i.id = ?`,
        [interviewId]
      );
      const skills = getQuestionKeywords(resumeData);

      // Get previous questions
      const previousQuestionRows = await dbAll(
        db,
        `SELECT question_text FROM questions WHERE interview_id = ?`,
        [interviewId]
      );
      const previousQuestions = previousQuestionRows.map(q => q.question_text);

      const newQuestion = await generateQuestion(interview.interview_type, question.difficulty, skills, previousQuestions);
      nextQuestionId = generateId('q');

      await dbRun(
        db,
        `INSERT INTO questions (id, interview_id, question_text, question_number, category, difficulty)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [nextQuestionId, interviewId, newQuestion.question, count + 1, newQuestion.category, question.difficulty]
      );
      nextQuestion = newQuestion.question;
    } else {
      isComplete = true;
      // Update interview status
      await dbRun(
        db,
        `UPDATE interviews SET status = 'completed', completed_at = CURRENT_TIMESTAMP
         WHERE id = ?`,
        [interviewId]
      );
    }

    res.json({
      success: true,
      evaluation,
      nextQuestion,
      nextQuestionId,
      questionNumber: count + 1,
      totalQuestions: 10,
      isComplete
    });
  } catch (error) {
    console.error('Answer submission error:', error);
    res.status(500).json({ error: 'Failed to process answer', details: String(error) });
  }
});

// Get interview progress
router.get('/:interviewId/progress', async (req: Request, res: Response) => {
  try {
    const { interviewId } = req.params;
    const db = getDatabase();

    const interview = await dbGet(
      db,
      `SELECT status, interview_type, difficulty, score FROM interviews WHERE id = ?`,
      [interviewId]
    );

    if (!interview) {
      return res.status(404).json({ error: 'Interview not found' });
    }

    const questionsRow = await dbGet(
      db,
      `SELECT COUNT(*) as count FROM questions WHERE interview_id = ?`,
      [interviewId]
    );
    const count = questionsRow?.count || 0;

    const answersRow = await dbGet(
      db,
      `SELECT COUNT(*) as count FROM answers WHERE question_id IN (
         SELECT id FROM questions WHERE interview_id = ?
       )`,
      [interviewId]
    );
    const answerCount = answersRow?.count || 0;

    res.json({
      interviewId,
      status: interview.status,
      interviewType: interview.interview_type,
      difficulty: interview.difficulty,
      totalQuestions: 10,
      answeredQuestions: answerCount,
      score: interview.score
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch progress', details: String(error) });
  }
});

export default router;
