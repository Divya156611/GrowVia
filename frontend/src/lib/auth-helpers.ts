/**
 * JWT Auth helpers for Next.js API routes
 */
import { NextRequest } from "next/server";

const JWT_SECRET = process.env.JWT_SECRET || "growvia-super-secret-jwt-key-production-ready-2026";
const JWT_EXPIRY = 60 * 60 * 24 * 7; // 7 days in seconds

export function signToken(payload: object): string {
  const jwt = require("jsonwebtoken");
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRY });
}

export function verifyToken(token: string): any {
  try {
    const jwt = require("jsonwebtoken");
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
}

export function getUserIdFromRequest(req: NextRequest): number | null {
  const auth = req.headers.get("authorization");
  if (!auth) return null;
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : auth;
  const payload = verifyToken(token);
  if (!payload || !payload.sub) return null;
  return parseInt(payload.sub, 10);
}

export function hashPassword(password: string): string {
  const bcrypt = require("bcryptjs");
  return bcrypt.hashSync(password, 10);
}

export function checkPassword(plain: string, hashed: string): boolean {
  try {
    const bcrypt = require("bcryptjs");
    return bcrypt.compareSync(plain, hashed);
  } catch {
    return false;
  }
}

export function jsonError(message: string, status: number = 400) {
  return Response.json({ detail: message }, { status });
}

export function jsonOk(data: object, status: number = 200) {
  return Response.json(data, { status });
}
