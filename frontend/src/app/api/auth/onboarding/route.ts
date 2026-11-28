// POST /api/auth/onboarding
import { NextRequest } from "next/server";
import {
  dbFindUserById, dbUpdateUser, dbSetUserSkills,
  dbAddBadge, dbAddNotification, dbGetUserSkills, formatUser
} from "@/lib/db";
import { getUserIdFromRequest, jsonError, jsonOk } from "@/lib/auth-helpers";

export async function POST(req: NextRequest) {
  try {
    const userId = getUserIdFromRequest(req);
    if (!userId) return jsonError("Not authenticated.", 401);

    const user = dbFindUserById(userId);
    if (!user) return jsonError("User not found.", 404);

    const body = await req.json();
    const {
      skills_to_learn = [],
      skills_to_teach = [],
      current_knowledge_level = "Beginner",
      target_level = "Project Ready",
      why_learn = "",
      preferred_learning_style = "Hands-on Live Coding",
      hours_per_week = 5,
      session_timings = "Evenings",
      location_preference = "Online",
      learning_goal = "Build end-to-end projects",
    } = body;

    dbUpdateUser(userId, {
      preferred_learning_style,
      hours_per_week,
      session_timings,
      location_preference,
      learning_goal,
      current_knowledge_level,
      target_level,
      onboarded: true,
      sparks_balance: Math.max(2, (user.sparks_balance || 0) + 2),
      reliability_score: 100.0,
      xp: (user.xp || 50) + 100,
    });

    dbSetUserSkills(userId, skills_to_learn, skills_to_teach, current_knowledge_level);

    dbAddBadge(userId, "onboarding_complete", "Pioneer Scholar", "Completed personalized onboarding & unlocked 2 starting Sparks", "⚡");
    dbAddNotification(userId, "Welcome to GrowVia ⚡", "Welcome to GrowVia! You have 2 starting Sparks.", "system", "/dashboard");

    const fresh = dbFindUserById(userId) || user;
    const skills = dbGetUserSkills(userId);

    return jsonOk({
      message: "Onboarding completed! 2 Starting ⚡ Sparks and 100% Reliability initialized.",
      user: formatUser(fresh, skills),
    });
  } catch (err: any) {
    console.error("[Onboarding Error]", err);
    return jsonError(err.message || "Onboarding failed.", 500);
  }
}
