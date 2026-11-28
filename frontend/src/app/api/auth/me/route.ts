// GET /api/auth/me
import { NextRequest } from "next/server";
import { dbFindUserById, dbGetUserSkills, formatUser } from "@/lib/db";
import { getUserIdFromRequest, jsonError, jsonOk } from "@/lib/auth-helpers";

export async function GET(req: NextRequest) {
  try {
    const userId = getUserIdFromRequest(req);
    if (!userId) return jsonError("Not authenticated.", 401);

    const user = dbFindUserById(userId);
    if (!user) return jsonError("User not found.", 404);

    const skills = dbGetUserSkills(userId);
    return jsonOk(formatUser(user, skills));
  } catch (err: any) {
    console.error("[Me Error]", err);
    return jsonError(err.message || "Failed to fetch user.", 500);
  }
}
