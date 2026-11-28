/**
 * GrowVia Database Layer
 * Uses better-sqlite3 for persistent storage.
 * On Vercel: DB lives in /tmp (ephemeral per cold start).
 * For true persistence on Vercel, set DATABASE_PATH env var or use Neon/Postgres.
 * Locally: DB lives at ./growvia_data.db
 */

import path from "path";
import fs from "fs";

// Determine DB path
const isVercel = process.env.VERCEL === "1";
const DB_PATH = process.env.DATABASE_PATH || (isVercel ? "/tmp/growvia.db" : path.join(process.cwd(), "growvia_data.db"));

let _db: any = null;

function getDB() {
  if (_db) return _db;
  try {
    // Dynamic require to avoid Next.js build-time issues
    const Database = require("better-sqlite3");
    _db = new Database(DB_PATH);
    _db.pragma("journal_mode = WAL");
    _db.pragma("foreign_keys = ON");
    initSchema(_db);
    return _db;
  } catch (err: any) {
    console.error("[DB] Failed to open database:", err.message);
    throw err;
  }
}

function initSchema(db: any) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      hashed_password TEXT NOT NULL,
      full_name TEXT NOT NULL,
      avatar_url TEXT DEFAULT 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
      bio TEXT DEFAULT 'Passionate student eager to learn and share skills!',
      college_name TEXT DEFAULT 'National Tech University',
      major TEXT DEFAULT 'Computer Science & Data',
      is_email_verified INTEGER DEFAULT 0,
      verification_code TEXT DEFAULT '849201',
      is_id_verified INTEGER DEFAULT 0,
      sparks_balance INTEGER DEFAULT 0,
      xp INTEGER DEFAULT 50,
      level INTEGER DEFAULT 1,
      reliability_score REAL DEFAULT 100.0,
      strike_count INTEGER DEFAULT 0,
      is_blocked INTEGER DEFAULT 0,
      learning_streak INTEGER DEFAULT 0,
      teaching_streak INTEGER DEFAULT 0,
      onboarded INTEGER DEFAULT 0,
      preferred_learning_style TEXT DEFAULT 'Hands-on Live Coding',
      hours_per_week REAL DEFAULT 5.0,
      session_timings TEXT DEFAULT 'Evenings',
      location_preference TEXT DEFAULT 'Online',
      learning_goal TEXT DEFAULT 'Build end-to-end projects',
      current_knowledge_level TEXT DEFAULT 'Beginner',
      target_level TEXT DEFAULT 'Project Ready',
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS skills (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      skill_type TEXT NOT NULL,
      proficiency TEXT DEFAULT 'Beginner'
    );

    CREATE TABLE IF NOT EXISTS badges (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      badge_key TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      icon TEXT DEFAULT '🏆',
      unlocked_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      mentor_id INTEGER NOT NULL REFERENCES users(id),
      learner_id INTEGER NOT NULL REFERENCES users(id),
      title TEXT NOT NULL,
      skill_name TEXT NOT NULL,
      scheduled_at TEXT DEFAULT (datetime('now')),
      status TEXT DEFAULT 'scheduled',
      duration_minutes INTEGER DEFAULT 20,
      spark_awarded INTEGER DEFAULT 0,
      meeting_link TEXT DEFAULT 'growvia-live-room',
      agenda TEXT DEFAULT '1. Concept review\n2. Live coding\n3. Q&A',
      task_list TEXT DEFAULT '[]',
      shared_notes TEXT DEFAULT '# GrowVia Notes',
      code_data TEXT DEFAULT '# GrowVia Live Code',
      code_language TEXT DEFAULT 'python',
      rating REAL,
      review TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      type TEXT DEFAULT 'system',
      is_read INTEGER DEFAULT 0,
      link TEXT DEFAULT '/dashboard',
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS roadmaps (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      skill_name TEXT NOT NULL,
      current_level TEXT DEFAULT 'Beginner',
      target_level TEXT DEFAULT 'Project Ready',
      hours_per_week REAL DEFAULT 5.0,
      deadline TEXT DEFAULT '6 Weeks',
      purpose TEXT DEFAULT 'Career transition',
      modules_json TEXT NOT NULL DEFAULT '[]',
      completion_percentage REAL DEFAULT 0.0,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );
  `);
}

// ---- User Helpers ----

export function dbFindUserByEmail(email: string) {
  const db = getDB();
  return db.prepare("SELECT * FROM users WHERE email = ? COLLATE NOCASE").get(email.trim().toLowerCase());
}

export function dbFindUserById(id: number) {
  const db = getDB();
  return db.prepare("SELECT * FROM users WHERE id = ?").get(id);
}

export function dbCreateUser(data: {
  email: string;
  hashed_password: string;
  full_name: string;
  college_name?: string;
  major?: string;
  verification_code: string;
}) {
  const db = getDB();
  const result = db.prepare(`
    INSERT INTO users (email, hashed_password, full_name, college_name, major, verification_code, sparks_balance, xp, level, reliability_score, is_email_verified, onboarded)
    VALUES (?, ?, ?, ?, ?, ?, 0, 50, 1, 100.0, 0, 0)
  `).run(
    data.email.trim().toLowerCase(),
    data.hashed_password,
    data.full_name.trim(),
    data.college_name || "Campus Scholar",
    data.major || "General Studies",
    data.verification_code
  );
  return dbFindUserById(result.lastInsertRowid as number);
}

export function dbUpdateUser(id: number, fields: Record<string, any>) {
  const db = getDB();
  const keys = Object.keys(fields);
  if (keys.length === 0) return;
  const setClause = keys.map((k) => `${k} = ?`).join(", ");
  const values = keys.map((k) => fields[k]);
  db.prepare(`UPDATE users SET ${setClause}, updated_at = datetime('now') WHERE id = ?`).run(...values, id);
}

export function dbGetUserSkills(userId: number) {
  const db = getDB();
  return db.prepare("SELECT * FROM skills WHERE user_id = ?").all(userId) as any[];
}

export function dbSetUserSkills(userId: number, learnSkills: string[], teachSkills: string[], level: string) {
  const db = getDB();
  db.prepare("DELETE FROM skills WHERE user_id = ?").run(userId);
  const insert = db.prepare("INSERT INTO skills (user_id, name, skill_type, proficiency) VALUES (?, ?, ?, ?)");
  for (const s of learnSkills) {
    if (s.trim()) insert.run(userId, s.trim(), "learn", level || "Beginner");
  }
  for (const s of teachSkills) {
    if (s.trim()) insert.run(userId, s.trim(), "teach", "Intermediate");
  }
}

export function dbAddBadge(userId: number, key: string, title: string, description: string, icon: string) {
  const db = getDB();
  const existing = db.prepare("SELECT id FROM badges WHERE user_id = ? AND badge_key = ?").get(userId, key);
  if (!existing) {
    db.prepare("INSERT INTO badges (user_id, badge_key, title, description, icon) VALUES (?, ?, ?, ?, ?)").run(userId, key, title, description, icon);
  }
}

export function dbGetUserBadges(userId: number) {
  const db = getDB();
  return db.prepare("SELECT * FROM badges WHERE user_id = ? ORDER BY unlocked_at DESC").all(userId) as any[];
}

export function dbAddNotification(userId: number, title: string, message: string, type: string, link: string) {
  const db = getDB();
  db.prepare("INSERT INTO notifications (user_id, title, message, type, link) VALUES (?, ?, ?, ?, ?)").run(userId, title, message, type, link);
}

export function dbGetUserNotifications(userId: number) {
  const db = getDB();
  return db.prepare("SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 20").all(userId) as any[];
}

// ---- Format user for API response ----
export function formatUser(user: any, skills: any[]) {
  return {
    id: user.id,
    email: user.email,
    full_name: user.full_name,
    avatar_url: user.avatar_url,
    bio: user.bio,
    college_name: user.college_name,
    major: user.major,
    is_email_verified: Boolean(user.is_email_verified),
    is_id_verified: Boolean(user.is_id_verified),
    sparks_balance: user.sparks_balance,
    xp: user.xp,
    level: user.level,
    reliability_score: user.reliability_score,
    strike_count: user.strike_count,
    is_blocked: Boolean(user.is_blocked),
    learning_streak: user.learning_streak,
    teaching_streak: user.teaching_streak,
    onboarded: Boolean(user.onboarded),
    preferred_learning_style: user.preferred_learning_style,
    hours_per_week: user.hours_per_week,
    session_timings: user.session_timings,
    location_preference: user.location_preference,
    learning_goal: user.learning_goal,
    current_knowledge_level: user.current_knowledge_level,
    target_level: user.target_level,
    skills_to_learn: skills.filter((s) => s.skill_type === "learn").map((s) => s.name),
    skills_to_teach: skills.filter((s) => s.skill_type === "teach").map((s) => s.name),
  };
}
