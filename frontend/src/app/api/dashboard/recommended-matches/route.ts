// GET /api/dashboard/recommended-matches
import { NextRequest } from "next/server";
import { getUserIdFromRequest, jsonError, jsonOk } from "@/lib/auth-helpers";

export async function GET(req: NextRequest) {
  try {
    const userId = getUserIdFromRequest(req);
    if (!userId) return jsonError("Not authenticated.", 401);
    // Return empty matches for now — can be expanded later
    return jsonOk([]);
  } catch (err: any) {
    return jsonError(err.message || "Failed.", 500);
  }
}
