// POST /api/auth/signup
import { NextRequest } from "next/server";
import {
  dbFindUserByEmail, dbCreateUser, dbGetUserSkills, formatUser
} from "@/lib/db";
import { hashPassword, signToken, jsonError, jsonOk } from "@/lib/auth-helpers";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, password, full_name, college_name, major } = body;

    if (!email || !password || !full_name) {
      return jsonError("Email, password, and full name are required.", 400);
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return jsonError("Please provide a valid email address.", 400);
    }
    if (password.length < 6) {
      return jsonError("Password must be at least 6 characters long.", 400);
    }

    const existing = dbFindUserByEmail(email);
    if (existing) {
      return jsonError("An account with this email already exists. Please sign in.", 400);
    }

    // Generate 6-digit OTP
    const otp = String(Math.floor(100000 + Math.random() * 900000));
    console.log(`\n=======================================================`);
    console.log(`⚡ [GROWVIA OTP] Verification code for ${email}: ${otp}`);
    console.log(`=======================================================\n`);

    const hashed = hashPassword(password);
    const newUser = dbCreateUser({
      email,
      hashed_password: hashed,
      full_name,
      college_name: college_name || "Campus Scholar",
      major: major || "General Studies",
      verification_code: otp,
    });

    const token = signToken({ sub: String(newUser.id), email: newUser.email });
    const skills = dbGetUserSkills(newUser.id);

    return jsonOk({
      access_token: token,
      token_type: "bearer",
      user: formatUser(newUser, skills),
      email: newUser.email,
      dev_otp: otp,
      message: `Verification code sent. Use ${otp} to verify your account.`,
    });
  } catch (err: any) {
    console.error("[Signup Error]", err);
    return jsonError(err.message || "Signup failed. Please try again.", 500);
  }
}
