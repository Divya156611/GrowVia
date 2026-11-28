// POST /api/sessions/[id]/complete-ai-assistant
import { NextRequest } from "next/server";
import { getUserIdFromRequest, jsonError, jsonOk } from "@/lib/auth-helpers";

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userId = getUserIdFromRequest(req);
    if (!userId) return jsonError("Not authenticated.", 401);

    return jsonOk({
      summary: "Great session! You covered key concepts and practiced hands-on implementation.",
      quiz: [
        {
          question: "What is the main benefit of peer-to-peer learning?",
          options: ["Speed", "Active engagement", "Cost", "Convenience"],
          answer: "Active engagement",
          explanation: "Peer-to-peer learning encourages active participation and deeper understanding.",
        },
      ],
      homework: "Review today's concepts and try building a small project to reinforce your learning.",
      sparks_awarded: 1,
    });
  } catch (err: any) {
    return jsonError(err.message || "Failed.", 500);
  }
}
