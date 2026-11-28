// GET /api/dashboard/stats
import { NextRequest } from "next/server";
import { dbFindUserById, dbGetUserBadges, dbGetUserSkills, formatUser } from "@/lib/db";
import { getUserIdFromRequest, jsonError, jsonOk } from "@/lib/auth-helpers";

export async function GET(req: NextRequest) {
  try {
    const userId = getUserIdFromRequest(req);
    if (!userId) return jsonError("Not authenticated.", 401);

    const user = dbFindUserById(userId);
    if (!user) return jsonError("User not found.", 404);

    const badges = dbGetUserBadges(userId);

    return jsonOk({
      sparks_balance: user.sparks_balance || 0,
      weekly_hours: user.hours_per_week || 5.0,
      roadmap_completion_pct: 0,
      reliability_score: user.reliability_score || 100.0,
      learning_streak: user.learning_streak || 0,
      teaching_streak: user.teaching_streak || 0,
      xp: user.xp || 50,
      level: user.level || 1,
      is_email_verified: Boolean(user.is_email_verified),
      is_id_verified: Boolean(user.is_id_verified),
      upcoming_sessions: [],
      recent_badges: badges.slice(0, 4).map((b: any) => ({
        title: b.title,
        icon: b.icon,
        desc: b.description,
      })),
      active_roadmap_id: null,
      active_roadmap_title: null,
    });
  } catch (err: any) {
    console.error("[Dashboard Stats Error]", err);
    return jsonError(err.message || "Failed.", 500);
  }
}
