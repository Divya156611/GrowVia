// GET /api/sessions/[id]  — get or auto-create a sandbox session
import { NextRequest } from "next/server";
import { dbFindUserById } from "@/lib/db";
import { getUserIdFromRequest, jsonError, jsonOk } from "@/lib/auth-helpers";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userId = getUserIdFromRequest(req);
    if (!userId) return jsonError("Not authenticated.", 401);

    const user = dbFindUserById(userId);
    if (!user) return jsonError("User not found.", 404);

    const sessionId = parseInt(params.id, 10);

    // Auto-create sandbox session for the user
    const sandboxSession = {
      id: sessionId || 1,
      mentor_id: userId,
      learner_id: userId,
      title: `${user.full_name}'s Practice Session`,
      skill_name: "General Practice",
      scheduled_at: new Date().toISOString(),
      status: "active",
      duration_minutes: 20,
      spark_awarded: false,
      meeting_link: `growvia-room-${sessionId}`,
      agenda: "1. Review concepts\n2. Live coding\n3. AI summary",
      task_list: JSON.stringify([
        { id: 1, text: "Walk through core concepts", done: false },
        { id: 2, text: "Pair-programming practice task", done: false },
        { id: 3, text: "Generate AI summary & quiz", done: false },
      ]),
      shared_notes: `# GrowVia Session Notes\n\nParticipant: ${user.full_name}\n\n- Document key insights here\n`,
      code_data: `# Welcome to GrowVia Live Editor!\n# Scholar: ${user.full_name}\n\ndef main():\n    print("GrowVia Live Coding Session ⚡")\n\nif __name__ == "__main__":\n    main()\n`,
      code_language: "python",
      mentor: {
        id: userId,
        full_name: user.full_name,
        avatar_url: user.avatar_url,
        college_name: user.college_name,
        reliability_score: user.reliability_score,
      },
      learner: {
        id: userId,
        full_name: user.full_name,
        avatar_url: user.avatar_url,
        college_name: user.college_name,
        reliability_score: user.reliability_score,
      },
    };

    return jsonOk(sandboxSession);
  } catch (err: any) {
    return jsonError(err.message || "Failed.", 500);
  }
}
