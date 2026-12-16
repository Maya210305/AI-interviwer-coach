// server/services/db.js — Persistent SQLite database using Node's built-in node:sqlite
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = join(__dirname, '..', 'data');
const DB_PATH = process.env.SQLITE_DB_PATH || join(DATA_DIR, 'interview_ai.db');

mkdirSync(dirname(DB_PATH), { recursive: true });

export const db = new DatabaseSync(DB_PATH);

db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

// ─── Schema Initialization ────────────────────────────────────────────────────
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id            TEXT PRIMARY KEY,
    email         TEXT NOT NULL UNIQUE COLLATE NOCASE,
    password_hash TEXT,
    display_name  TEXT NOT NULL,
    avatar_url    TEXT,
    google_id     TEXT UNIQUE,
    provider      TEXT NOT NULL DEFAULT 'email',
    created_at    TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS interviews (
    id                        TEXT PRIMARY KEY,
    user_id                   TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    session_id                TEXT,
    job_role                  TEXT NOT NULL,
    interview_type            TEXT NOT NULL,
    difficulty                TEXT NOT NULL,
    duration                  INTEGER NOT NULL DEFAULT 0,
    scores                    TEXT NOT NULL DEFAULT '{}',
    questions_and_evaluations TEXT NOT NULL DEFAULT '[]',
    overall_tips              TEXT NOT NULL DEFAULT '[]',
    created_at                TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS resumes (
    user_id     TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    file_name   TEXT NOT NULL,
    raw_text    TEXT NOT NULL,
    parsed      TEXT NOT NULL DEFAULT '{}',
    uploaded_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS conversations (
    id         TEXT PRIMARY KEY,
    user_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title      TEXT NOT NULL DEFAULT 'New Conversation',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS messages (
    id              TEXT PRIMARY KEY,
    conversation_id TEXT NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    role            TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
    content         TEXT NOT NULL,
    created_at      TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS password_resets (
    token      TEXT PRIMARY KEY,
    user_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at INTEGER NOT NULL,
    used       INTEGER NOT NULL DEFAULT 0
  );

  CREATE INDEX IF NOT EXISTS idx_interviews_user_created ON interviews(user_id, created_at DESC);
  CREATE INDEX IF NOT EXISTS idx_conversations_user_created ON conversations(user_id, created_at DESC);
  CREATE INDEX IF NOT EXISTS idx_messages_conv_created ON messages(conversation_id, created_at ASC);
`);

export default db;
