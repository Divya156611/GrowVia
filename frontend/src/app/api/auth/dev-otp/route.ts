// GET /api/auth/dev-otp — returns current OTP for the logged-in user (dev helper)
import { NextRequest } from "next/server";
import { dbFindUserById } from "@/lib/db";
import { getUserIdFromRequest, jsonError, jsonOk } from "@/lib/auth-helpers";

export async function GET(req: NextRequest) {
  try {
    const userId = getUserIdFromRequest(req);
    if (!userId) return jsonError("Not authenticated.", 401);

    const user = dbFindUserById(userId);
    if (!user) return jsonError("User not found.", 404);

    return jsonOk({
      code: user.verification_code,
      email: user.email,
    });
  } catch (err: any) {
    return jsonError(err.message || "Failed.", 500);
  }
}
