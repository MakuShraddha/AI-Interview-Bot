import { Router, Request, Response } from 'express';
import { getDatabase } from '../db/connection.js';
import { generateInterviewReport } from '../utils/openai-service.js';

const router = Router();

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

// Get all interviews for a resume
router.get('/resume/:resumeId', async (req: Request, res: Response) => {
  try {
    const { resumeId } = req.params;
    const db = getDatabase();

    const interviews = await dbAll(
      db,
      `SELECT id, interview_type, difficulty, status, score, created_at, completed_at
       FROM interviews
       WHERE resume_id = ?
       ORDER BY created_at DESC`,
      [resumeId]
    );

    res.json(interviews);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch interviews', details: String(error) });
  }
});

// Get interview details with questions and answers
router.get('/:interviewId/details', async (req: Request, res: Response) => {
  try {
    const { interviewId } = req.params;
    const db = getDatabase();

    const interview = await dbGet(
      db,
      `SELECT id, interview_type, difficulty, status, score, created_at, completed_at
       FROM interviews WHERE id = ?`,
      [interviewId]
    );

    if (!interview) {
      return res.status(404).json({ error: 'Interview not found' });
    }

    const questions = await dbAll(
      db,
      `SELECT q.id, q.question_text, q.question_number, q.category, q.difficulty
       FROM questions q
       WHERE q.interview_id = ?
       ORDER BY q.question_number`,
      [interviewId]
    );

    const questionsWithAnswers = await Promise.all(
      questions.map(async (q) => {
        const answer = await dbGet(
          db,
          `SELECT user_answer, score, feedback, is_correct, ai_evaluation
           FROM answers WHERE question_id = ?`,
          [q.id]
        );
        return {
          ...q,
          answer: answer || null
        };
      })
    );

    res.json({
      ...interview,
      questions: questionsWithAnswers
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch interview details', details: String(error) });
  }
});

// Generate and get report
router.get('/:interviewId/report', async (req: Request, res: Response) => {
  try {
    const { interviewId } = req.params;
    const db = getDatabase();

    // Check if report already exists
    const existingReport = await dbGet(
      db,
      `SELECT summary FROM interview_reports WHERE interview_id = ?`,
      [interviewId]
    );

    if (existingReport) {
      return res.json({ report: existingReport.summary });
    }

    // Get all answers for the interview
    const answers = await dbAll(
      db,
      `SELECT q.question_text, a.user_answer, a.score, a.feedback
       FROM questions q
       LEFT JOIN answers a ON q.id = a.question_id
       WHERE q.interview_id = ?
       ORDER BY q.question_number`,
      [interviewId]
    );

    const interview = await dbGet(
      db,
      `SELECT interview_type FROM interviews WHERE id = ?`,
      [interviewId]
    );

    if (!interview || answers.length === 0) {
      return res.status(404).json({ error: 'Interview not found or incomplete' });
    }

    // Generate report
    const report = await generateInterviewReport(answers, interview.interview_type);

    // Store report
    const reportId = 'rep_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    await dbRun(
      db,
      `INSERT INTO interview_reports (id, interview_id, summary)
       VALUES (?, ?, ?)`,
      [reportId, interviewId, report]
    );

    res.json({ report });
  } catch (error) {
    console.error('Report generation error:', error);
    res.status(500).json({ error: 'Failed to generate report', details: String(error) });
  }
});

// Get all historical interviews
router.get('/', async (req: Request, res: Response) => {
  try {
    const db = getDatabase();

    const interviews = await dbAll(
      db,
      `SELECT i.id, i.interview_type, i.difficulty, i.status, i.score, i.created_at,
              r.name, r.email
       FROM interviews i
       JOIN resumes r ON i.resume_id = r.id
       ORDER BY i.created_at DESC
       LIMIT 100`
    );

    res.json(interviews);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch history', details: String(error) });
  }
});

export default router;
