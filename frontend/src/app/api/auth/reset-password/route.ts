// POST /api/auth/reset-password
import { NextRequest } from "next/server";
import { dbFindUserById, dbUpdateUser } from "@/lib/db";
import { verifyToken, hashPassword, jsonOk, jsonError } from "@/lib/auth-helpers";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { token, new_password } = body;
    if (!token || !new_password) return jsonError("Token and new password are required.", 400);

    const payload = verifyToken(token);
    if (!payload || !payload.sub) return jsonError("Invalid or expired reset token.", 400);

    const userId = parseInt(payload.sub, 10);
    const user = dbFindUserById(userId);
    if (!user) return jsonError("User not found.", 404);

    dbUpdateUser(userId, { hashed_password: hashPassword(new_password) });
    return jsonOk({ message: "Password updated successfully. Please log in." });
  } catch (err: any) {
    return jsonError(err.message || "Failed.", 500);
  }
}
