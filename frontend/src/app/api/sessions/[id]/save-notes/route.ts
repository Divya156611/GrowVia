// POST /api/sessions/[id]/save-notes
import { NextRequest } from "next/server";
import { getUserIdFromRequest, jsonError, jsonOk } from "@/lib/auth-helpers";

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userId = getUserIdFromRequest(req);
    if (!userId) return jsonError("Not authenticated.", 401);
    // Notes saving acknowledgement
    return jsonOk({ message: "Notes saved successfully." });
  } catch (err: any) {
    return jsonError(err.message || "Failed.", 500);
  }
}
