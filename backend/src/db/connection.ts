import sqlite3 from 'sqlite3';
import { dirname } from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const dataDir = `${__dirname}/../../data`;
const dbPath = process.env.DATABASE_PATH || `${dataDir}/interviews.db`;

// Ensure data directory exists
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

let db: sqlite3.Database | null = null;

export function getDatabase(): sqlite3.Database {
  if (!db) {
    db = new sqlite3.Database(dbPath, (err) => {
      if (err) console.error('Database connection error:', err);
    });
    db.configure('busyTimeout', 5000);
  }
  return db;
}

export function closeDatabase() {
  if (db) {
    db.close((err) => {
      if (err) console.error('Error closing database:', err);
      db = null;
    });
  }
}
