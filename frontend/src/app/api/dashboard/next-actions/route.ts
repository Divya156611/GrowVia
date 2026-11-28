// GET /api/dashboard/next-actions
import { NextRequest } from "next/server";
import { dbFindUserById } from "@/lib/db";
import { getUserIdFromRequest, jsonError, jsonOk } from "@/lib/auth-helpers";

export async function GET(req: NextRequest) {
  try {
    const userId = getUserIdFromRequest(req);
    if (!userId) return jsonError("Not authenticated.", 401);

    const user = dbFindUserById(userId);
    if (!user) return jsonError("User not found.", 404);

    const actions: any[] = [];

    if (!user.is_email_verified) {
      actions.push({
        id: "verify_email",
        title: "Verify your Student Email",
        subtitle: "Enter your 6-digit OTP to unlock +50 XP and Verified Scholar badge",
        action_text: "Verify Now",
        action_link: "/dashboard?action=verify_email",
        accent: "amber",
      });
    }

    if (!user.is_id_verified) {
      actions.push({
        id: "verify_id",
        title: "Upload Campus Student ID",
        subtitle: "Boost your Trust & Reliability score to 100%",
        action_text: "Upload Card",
        action_link: "/dashboard?action=verify_id",
        accent: "lime",
      });
    }

    actions.push({
      id: "book_session",
      title: "Book a 20-min Micro-Mentorship Session",
      subtitle: "Exchange 1 Spark with a peer to accelerate your learning roadmap",
      action_text: "Find Mentors",
      action_link: "/discover",
      accent: "lime",
    });

    actions.push({
      id: "weekly_challenge",
      title: "Submit Weekly Community Challenge",
      subtitle: "Earn +150 XP and climb the campus leaderboard",
      action_text: "View Circles",
      action_link: "/discover?tab=communities",
      accent: "amber",
    });

    return jsonOk(actions);
  } catch (err: any) {
    return jsonError(err.message || "Failed.", 500);
  }
}
