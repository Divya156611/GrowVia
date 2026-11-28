// GET /api/communities  — returns empty list (expandable)
import { NextRequest } from "next/server";
import { jsonOk } from "@/lib/auth-helpers";

export async function GET(req: NextRequest) {
  return jsonOk([]);
}
