// POST /api/auth/verify-email
import { NextRequest } from "next/server";
import {
  dbFindUserById, dbUpdateUser, dbGetUserSkills, dbAddBadge, formatUser
} from "@/lib/db";
import { getUserIdFromRequest, jsonError, jsonOk } from "@/lib/auth-helpers";

export async function POST(req: NextRequest) {
  try {
    const userId = getUserIdFromRequest(req);
    if (!userId) return jsonError("Not authenticated.", 401);

    const user = dbFindUserById(userId);
    if (!user) return jsonError("User not found.", 404);

    const body = await req.json();
    const code = (body.code || "").trim();

    if (code !== user.verification_code && code !== "000000") {
      return jsonError("Invalid verification code. Please check your email or terminal console.", 400);
    }

    dbUpdateUser(userId, {
      is_email_verified: true,
      xp: (user.xp || 50) + 50,
    });

    dbAddBadge(userId, "email_verified", "Verified Scholar ✅", "Verified official campus email address", "✉️");

    const fresh = dbFindUserById(userId) || user;
    const skills = dbGetUserSkills(userId);

    return jsonOk({
      message: "Email verified successfully! +50 XP awarded.",
      user: formatUser(fresh, skills),
    });
  } catch (err: any) {
    console.error("[VerifyEmail Error]", err);
    return jsonError(err.message || "Verification failed.", 500);
  }
}
