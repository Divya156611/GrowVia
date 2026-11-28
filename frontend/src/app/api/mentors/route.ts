// GET /api/mentors  — peer discovery
import { NextRequest } from "next/server";
import { getUserIdFromRequest, jsonError, jsonOk } from "@/lib/auth-helpers";

export async function GET(req: NextRequest) {
  try {
    const userId = getUserIdFromRequest(req);
    if (!userId) return jsonError("Not authenticated.", 401);
    // Return empty list — this can be populated with real DB query later
    return jsonOk([]);
  } catch (err: any) {
    return jsonError(err.message || "Failed.", 500);
  }
}
