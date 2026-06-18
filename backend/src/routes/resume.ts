import { Router, Request, Response } from 'express';
import multer from 'multer';
import { getDatabase } from '../db/connection.js';
import { parseResumeFromPDF } from '../utils/resume-parser.js';

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 50 * 1024 * 1024 } });

function generateId() {
  return 'res_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

// Helper to run database queries as promises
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

router.post('/upload', upload.single('resume'), async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const resumeData = await parseResumeFromPDF(req.file.buffer);
    // Accept optional metadata fields from the frontend
    const meta: any = {};
    if (req.body.name) meta.name = req.body.name;
    if (req.body.age) meta.age = parseInt(req.body.age, 10) || null;
    if (req.body.graduationYear) meta.graduationYear = parseInt(req.body.graduationYear, 10) || null;
    if (req.body.email) meta.email = req.body.email;
    if (req.body.phone) meta.phone = req.body.phone;
    const resumeId = generateId();
    const db = getDatabase();
    const candidateName = req.body.name || resumeData.name || '';
    const candidateEmail = req.body.email || resumeData.email || null;

    await dbRun(
      db,
      `INSERT INTO resumes (id, name, email, phone, skills, experience, education, raw_text, meta)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        resumeId,
        candidateName,
        candidateEmail,
        resumeData.phone || null,
        JSON.stringify(resumeData.skills),
        JSON.stringify(resumeData.experience),
        JSON.stringify(resumeData.education),
        resumeData.rawText,
        JSON.stringify(meta)
      ]
    );

    res.json({
      success: true,
      resumeId,
      data: {
        name: candidateName,
        email: candidateEmail,
        phone: resumeData.phone,
        skills: resumeData.skills,
        experience: resumeData.experience,
        education: resumeData.education,
        meta
      }
    });
  } catch (error) {
    console.error('Resume upload error:', error);
    res.status(500).json({ error: 'Failed to process resume', details: String(error) });
  }
});

router.get('/:resumeId', async (req: Request, res: Response) => {
  try {
    const { resumeId } = req.params;
    const db = getDatabase();

    const resume = await dbGet(
      db,
      `SELECT id, name, email, phone, skills, experience, education, raw_text, meta, created_at
       FROM resumes WHERE id = ?`,
      [resumeId]
    );

    if (!resume) {
      return res.status(404).json({ error: 'Resume not found' });
    }

    res.json({
      ...resume,
      skills: JSON.parse(resume.skills || '[]'),
      experience: JSON.parse(resume.experience || '[]'),
      education: JSON.parse(resume.education || '[]'),
      meta: resume.meta ? JSON.parse(resume.meta) : null
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch resume', details: String(error) });
  }
});

router.get('/', async (req: Request, res: Response) => {
  try {
    const db = getDatabase();
    const resumes = await dbAll(
      db,
      `SELECT id, name, email, phone, skills, education, meta, created_at
       FROM resumes ORDER BY created_at DESC LIMIT 50`
    );

    const formattedResumes = resumes.map(r => ({
      ...r,
      skills: JSON.parse(r.skills || '[]'),
      education: JSON.parse(r.education || '[]'),
      meta: r.meta ? JSON.parse(r.meta) : null
    }));

    res.json(formattedResumes);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch resumes', details: String(error) });
  }
});

export default router;
