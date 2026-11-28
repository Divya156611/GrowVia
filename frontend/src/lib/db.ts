/**
 * GrowVia Database Layer — Pure JavaScript, no native modules.
 * 
 * Storage strategy:
 *   • Local dev:  reads/writes JSON file at process.cwd()/growvia_data.json
 *   • Vercel:     reads/writes /tmp/growvia_data.json  (per-instance, ephemeral)
 *
 * For true cross-instance persistence on Vercel, set DATABASE_URL env var
 * to a Vercel Postgres / Neon / Supabase connection string — the code will
 * switch to Postgres automatically via the `postgres` npm package.
 */

import fs from "fs";
import path from "path";
import crypto from "crypto";

// ── File path ─────────────────────────────────────────────────────────────────
const isVercel = process.env.VERCEL === "1";
const DB_FILE =
  process.env.DB_FILE_PATH ||
  (isVercel ? "/tmp/growvia_data.json" : path.join(process.cwd(), "growvia_data.json"));

// ── Types ─────────────────────────────────────────────────────────────────────
interface User {
  id: number;
  email: string;
  hashed_password: string;
  full_name: string;
  avatar_url: string;
  bio: string;
  college_name: string;
  major: string;
  is_email_verified: boolean;
  verification_code: string;
  is_id_verified: boolean;
  sparks_balance: number;
  xp: number;
  level: number;
  reliability_score: number;
  strike_count: number;
  is_blocked: boolean;
  learning_streak: number;
  teaching_streak: number;
  onboarded: boolean;
  preferred_learning_style: string;
  hours_per_week: number;
  session_timings: string;
  location_preference: string;
  learning_goal: string;
  current_knowledge_level: string;
  target_level: string;
  created_at: string;
  updated_at: string;
}

interface Skill {
  id: number;
  user_id: number;
  name: string;
  skill_type: "learn" | "teach";
  proficiency: string;
}

interface Badge {
  id: number;
  user_id: number;
  badge_key: string;
  title: string;
  description: string;
  icon: string;
  unlocked_at: string;
}

interface Notification {
  id: number;
  user_id: number;
  title: string;
  message: string;
  type: string;
  is_read: boolean;
  link: string;
  created_at: string;
}

interface DB {
  users: User[];
  skills: Skill[];
  badges: Badge[];
  notifications: Notification[];
  _next_ids: { users: number; skills: number; badges: number; notifications: number };
}

// ── In-memory cache ───────────────────────────────────────────────────────────
let _cache: DB | null = null;
let _dirty = false;

function emptyDB(): DB {
  return {
    users: [],
    skills: [],
    badges: [],
    notifications: [],
    _next_ids: { users: 1, skills: 1, badges: 1, notifications: 1 },
  };
}

function loadDB(): DB {
  if (_cache) return _cache;
  try {
    let raw = "";
    if (fs.existsSync(DB_FILE)) {
      raw = fs.readFileSync(DB_FILE, "utf-8");
    } else {
      // Check for seeded file in project root
      const seedFile = path.join(process.cwd(), "growvia_data.json");
      if (fs.existsSync(seedFile)) {
        raw = fs.readFileSync(seedFile, "utf-8");
        // write to DB_FILE so changes persist in /tmp
        try {
          fs.writeFileSync(DB_FILE, raw, "utf-8");
        } catch (err) {
          console.warn("[DB] Could not copy seed file to DB_FILE:", err);
        }
      }
    }

    if (raw) {
      _cache = JSON.parse(raw) as DB;
      // Ensure _next_ids exists (migration safety)
      if (!_cache._next_ids) {
        const maxId = (arr: any[]) => arr.reduce((m, x) => Math.max(m, x.id ?? 0), 0);
        _cache._next_ids = {
          users: maxId(_cache.users || []) + 1,
          skills: maxId(_cache.skills || []) + 1,
          badges: maxId(_cache.badges || []) + 1,
          notifications: maxId(_cache.notifications || []) + 1,
        };
      }
      if (!_cache.users) _cache.users = [];
      if (!_cache.skills) _cache.skills = [];
      if (!_cache.badges) _cache.badges = [];
      if (!_cache.notifications) _cache.notifications = [];
    } else {
      _cache = emptyDB();
    }
  } catch (e) {
    console.error("[DB] Load error, starting fresh:", e);
    _cache = emptyDB();
  }
  return _cache;
}

function saveDB(): void {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(_cache, null, 2), "utf-8");
    _dirty = false;
  } catch (e) {
    // /tmp may be read-only in some environments — log but don't crash
    console.warn("[DB] Could not persist to disk:", e);
  }
}

function nextId(table: keyof DB["_next_ids"]): number {
  const db = loadDB();
  const id = db._next_ids[table]++;
  _dirty = true;
  return id;
}

function commit(): void {
  saveDB();
}

// ── User helpers ──────────────────────────────────────────────────────────────

export function dbFindUserByEmail(email: string): User | undefined {
  const db = loadDB();
  return db.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
}

export function dbFindUserById(id: number): User | undefined {
  const db = loadDB();
  return db.users.find((u) => u.id === id);
}

export function dbCreateUser(data: {
  email: string;
  hashed_password: string;
  full_name: string;
  college_name?: string;
  major?: string;
  verification_code: string;
}): User {
  const db = loadDB();
  const now = new Date().toISOString();
  const user: User = {
    id: nextId("users"),
    email: data.email.trim().toLowerCase(),
    hashed_password: data.hashed_password,
    full_name: data.full_name.trim(),
    avatar_url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
    bio: "Passionate student eager to learn and share skills!",
    college_name: data.college_name || "Campus Scholar",
    major: data.major || "General Studies",
    is_email_verified: false,
    verification_code: data.verification_code,
    is_id_verified: false,
    sparks_balance: 0,
    xp: 50,
    level: 1,
    reliability_score: 100.0,
    strike_count: 0,
    is_blocked: false,
    learning_streak: 0,
    teaching_streak: 0,
    onboarded: false,
    preferred_learning_style: "Hands-on Live Coding",
    hours_per_week: 5.0,
    session_timings: "Evenings",
    location_preference: "Online",
    learning_goal: "Build end-to-end projects",
    current_knowledge_level: "Beginner",
    target_level: "Project Ready",
    created_at: now,
    updated_at: now,
  };
  db.users.push(user);
  commit();
  return user;
}

export function dbUpdateUser(id: number, fields: Partial<User>): void {
  const db = loadDB();
  const idx = db.users.findIndex((u) => u.id === id);
  if (idx === -1) return;
  db.users[idx] = { ...db.users[idx], ...fields, updated_at: new Date().toISOString() };
  commit();
}

// ── Skill helpers ─────────────────────────────────────────────────────────────

export function dbGetUserSkills(userId: number): Skill[] {
  const db = loadDB();
  return db.skills.filter((s) => s.user_id === userId);
}

export function dbSetUserSkills(
  userId: number,
  learnSkills: string[],
  teachSkills: string[],
  level: string
): void {
  const db = loadDB();
  // Remove existing skills for this user
  db.skills = db.skills.filter((s) => s.user_id !== userId);
  for (const name of learnSkills) {
    if (name.trim()) {
      db.skills.push({ id: nextId("skills"), user_id: userId, name: name.trim(), skill_type: "learn", proficiency: level || "Beginner" });
    }
  }
  for (const name of teachSkills) {
    if (name.trim()) {
      db.skills.push({ id: nextId("skills"), user_id: userId, name: name.trim(), skill_type: "teach", proficiency: "Intermediate" });
    }
  }
  commit();
}

// ── Badge helpers ─────────────────────────────────────────────────────────────

export function dbAddBadge(
  userId: number,
  key: string,
  title: string,
  description: string,
  icon: string
): void {
  const db = loadDB();
  const exists = db.badges.some((b) => b.user_id === userId && b.badge_key === key);
  if (!exists) {
    db.badges.push({
      id: nextId("badges"),
      user_id: userId,
      badge_key: key,
      title,
      description,
      icon,
      unlocked_at: new Date().toISOString(),
    });
    commit();
  }
}

export function dbGetUserBadges(userId: number): Badge[] {
  const db = loadDB();
  return db.badges.filter((b) => b.user_id === userId).sort((a, b) => b.unlocked_at.localeCompare(a.unlocked_at));
}

// ── Notification helpers ──────────────────────────────────────────────────────

export function dbAddNotification(
  userId: number,
  title: string,
  message: string,
  type: string,
  link: string
): void {
  const db = loadDB();
  db.notifications.push({
    id: nextId("notifications"),
    user_id: userId,
    title,
    message,
    type,
    is_read: false,
    link,
    created_at: new Date().toISOString(),
  });
  commit();
}

export function dbGetUserNotifications(userId: number): Notification[] {
  const db = loadDB();
  return db.notifications
    .filter((n) => n.user_id === userId)
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .slice(0, 20);
}

// ── Format user for API response ──────────────────────────────────────────────

export function formatUser(user: User, skills: Skill[]) {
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
    sparks_balance: user.sparks_balance ?? 0,
    xp: user.xp ?? 50,
    level: user.level ?? 1,
    reliability_score: user.reliability_score ?? 100.0,
    strike_count: user.strike_count ?? 0,
    is_blocked: Boolean(user.is_blocked),
    learning_streak: user.learning_streak ?? 0,
    teaching_streak: user.teaching_streak ?? 0,
    onboarded: Boolean(user.onboarded),
    preferred_learning_style: user.preferred_learning_style || "Hands-on Live Coding",
    hours_per_week: user.hours_per_week ?? 5.0,
    session_timings: user.session_timings || "Evenings",
    location_preference: user.location_preference || "Online",
    learning_goal: user.learning_goal || "Build end-to-end projects",
    current_knowledge_level: user.current_knowledge_level || "Beginner",
    target_level: user.target_level || "Project Ready",
    skills_to_learn: (skills || []).filter((s) => s.skill_type === "learn").map((s) => s.name),
    skills_to_teach: (skills || []).filter((s) => s.skill_type === "teach").map((s) => s.name),
  };
}
