// POST /api/auth/google — Google OAuth sign-in/sign-up
import { NextRequest } from "next/server";
import {
  dbFindUserByEmail, dbCreateUser, dbFindUserById, dbUpdateUser,
  dbGetUserSkills, formatUser
} from "@/lib/db";
import { hashPassword, signToken, jsonError, jsonOk } from "@/lib/auth-helpers";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, full_name, avatar_url } = body;

    if (!email || !full_name) {
      return jsonError("Email and full name are required.", 400);
    }

    let user = dbFindUserByEmail(email);

    if (!user) {
      // Auto-create account for Google OAuth users
      user = dbCreateUser({
        email,
        hashed_password: hashPassword("google_oauth_" + email + "_auto"),
        full_name,
        college_name: "Campus Scholar",
        major: "General Studies",
        verification_code: "000000",
      });
      // Google OAuth users are already email-verified
      dbUpdateUser(user.id, { is_email_verified: true, xp: 100 });
      user = dbFindUserById(user.id) || user;
    }

    if (!user) {
      return jsonError("Unable to locate user account.", 500);
    }

    if (user.is_blocked) {
      return jsonError("Account is blocked due to safety violations.", 403);
    }

    const token = signToken({ sub: String(user.id), email: user.email });
    const skills = dbGetUserSkills(user.id);

    return jsonOk({
      access_token: token,
      token_type: "bearer",
      user: formatUser(user, skills),
      dev_otp: !user.is_email_verified ? user.verification_code : null,
    });
  } catch (err: any) {
    console.error("[Google Auth Error]", err);
    return jsonError(err.message || "Google authentication failed.", 500);
  }
}
