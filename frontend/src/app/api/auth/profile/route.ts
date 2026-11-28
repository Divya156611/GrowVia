// PUT /api/auth/profile
import { NextRequest } from "next/server";
import {
  dbFindUserById, dbUpdateUser, dbSetUserSkills,
  dbGetUserSkills, formatUser
} from "@/lib/db";
import { getUserIdFromRequest, jsonError, jsonOk } from "@/lib/auth-helpers";

export async function PUT(req: NextRequest) {
  try {
    const userId = getUserIdFromRequest(req);
    if (!userId) return jsonError("Not authenticated.", 401);

    const user = dbFindUserById(userId);
    if (!user) return jsonError("User not found.", 404);

    const body = await req.json();
    const updates: Record<string, any> = {};

    if (body.full_name?.trim()) updates.full_name = body.full_name.trim();
    if (body.college_name !== undefined) updates.college_name = body.college_name.trim();
    if (body.major !== undefined) updates.major = body.major.trim();
    if (body.bio !== undefined) updates.bio = body.bio.trim();
    if (body.avatar_url?.trim()) updates.avatar_url = body.avatar_url.trim();
    if (body.preferred_learning_style !== undefined) updates.preferred_learning_style = body.preferred_learning_style;
    if (body.hours_per_week !== undefined) updates.hours_per_week = body.hours_per_week;
    if (body.session_timings !== undefined) updates.session_timings = body.session_timings;
    if (body.location_preference !== undefined) updates.location_preference = body.location_preference;
    if (body.learning_goal !== undefined) updates.learning_goal = body.learning_goal;
    if (body.current_knowledge_level !== undefined) updates.current_knowledge_level = body.current_knowledge_level;
    if (body.target_level !== undefined) updates.target_level = body.target_level;

    if (Object.keys(updates).length > 0) {
      dbUpdateUser(userId, updates);
    }

    // Update skills if provided
    if (body.skills_to_learn !== undefined || body.skills_to_teach !== undefined) {
      const freshUser = dbFindUserById(userId) || user;
      const currentSkills = dbGetUserSkills(userId);
      const learnSkills = body.skills_to_learn ?? currentSkills.filter((s: any) => s.skill_type === "learn").map((s: any) => s.name);
      const teachSkills = body.skills_to_teach ?? currentSkills.filter((s: any) => s.skill_type === "teach").map((s: any) => s.name);
      dbSetUserSkills(userId, learnSkills, teachSkills, freshUser.current_knowledge_level || "Beginner");
    }

    const fresh = dbFindUserById(userId) || user;
    const skills = dbGetUserSkills(userId);

    return jsonOk({
      message: "Profile updated successfully! ⚡",
      user: formatUser(fresh, skills),
    });
  } catch (err: any) {
    console.error("[Profile Update Error]", err);
    return jsonError(err.message || "Profile update failed.", 500);
  }
}
