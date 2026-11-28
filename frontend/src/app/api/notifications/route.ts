// GET /api/notifications
import { NextRequest } from "next/server";
import { dbGetUserNotifications } from "@/lib/db";
import { getUserIdFromRequest, jsonError, jsonOk } from "@/lib/auth-helpers";

export async function GET(req: NextRequest) {
  try {
    const userId = getUserIdFromRequest(req);
    if (!userId) return jsonError("Not authenticated.", 401);
    const notifications = dbGetUserNotifications(userId);
    return jsonOk(notifications);
  } catch (err: any) {
    return jsonError(err.message || "Failed.", 500);
  }
}
