import sqlite3 from 'sqlite3';
import { dirname } from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const dataDir = `${__dirname}/../../data`;
const dbPath = `${dataDir}/interviews.db`;

// Create data directory if it doesn't exist
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database:', err);
    process.exit(1);
  }
});

// Create tables
function createRestTables() {
  db.exec(`
  CREATE TABLE IF NOT EXISTS interviews (
    id TEXT PRIMARY KEY,
    resume_id TEXT NOT NULL,
    interview_type TEXT NOT NULL,
    difficulty TEXT NOT NULL,
    status TEXT DEFAULT 'in_progress',
    score REAL,
    total_questions INTEGER DEFAULT 0,
    correct_answers INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP,
    FOREIGN KEY (resume_id) REFERENCES resumes(id)
  );

  CREATE TABLE IF NOT EXISTS questions (
    id TEXT PRIMARY KEY,
    interview_id TEXT NOT NULL,
    question_text TEXT NOT NULL,
    question_number INTEGER NOT NULL,
    category TEXT,
    difficulty TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (interview_id) REFERENCES interviews(id)
  );

  CREATE TABLE IF NOT EXISTS answers (
    id TEXT PRIMARY KEY,
    question_id TEXT NOT NULL,
    user_answer TEXT NOT NULL,
    ai_evaluation TEXT,
    is_correct BOOLEAN,
    score REAL,
    feedback TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (question_id) REFERENCES questions(id)
  );

  CREATE TABLE IF NOT EXISTS interview_reports (
    id TEXT PRIMARY KEY,
    interview_id TEXT NOT NULL UNIQUE,
    summary TEXT,
    strengths TEXT,
    weaknesses TEXT,
    recommendations TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (interview_id) REFERENCES interviews(id)
  );
`, (err) => {
    if (err) {
      console.error('Error creating rest of tables:', err);
      db.close();
      process.exit(1);
    }
    console.log('Database initialized successfully at:', dbPath);
    db.close();
  });
}

db.serialize(() => {
  db.run(`
  CREATE TABLE IF NOT EXISTS resumes (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT,
    phone TEXT,
    skills TEXT,
    experience TEXT,
    education TEXT,
    raw_text TEXT,
    meta TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  );
`, (err) => {
    if (err) {
      console.error('Error creating resumes table:', err);
      db.close();
      process.exit(1);
    }

    db.all(`PRAGMA table_info('resumes')`, (err, rows) => {
      if (err) {
        console.error('Error checking resumes schema:', err);
        db.close();
        process.exit(1);
      }

      const columnNames = rows.map((row: any) => row.name);
      if (!columnNames.includes('meta')) {
        db.run(`ALTER TABLE resumes ADD COLUMN meta TEXT`, (alterErr) => {
          if (alterErr) {
            console.error('Error adding meta column:', alterErr);
            db.close();
            process.exit(1);
          }
          createRestTables();
        });
      } else {
        createRestTables();
      }
    });
  });
});
