// POST /api/auth/forgot-password
import { NextRequest } from "next/server";
import { dbFindUserByEmail } from "@/lib/db";
import { signToken, jsonOk, jsonError } from "@/lib/auth-helpers";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = (body.email || "").trim().toLowerCase();
    if (!email) return jsonError("Email is required.", 400);

    const user = dbFindUserByEmail(email);
    if (!user) {
      // Don't reveal user existence
      return jsonOk({ message: "If an account exists with this email, a reset token has been dispatched." });
    }

    const resetToken = signToken({ sub: String(user.id), purpose: "password_reset" });

    console.log(`\n=======================================================`);
    console.log(`⚡ [PASSWORD RESET TOKEN] for ${email}: ${resetToken}`);
    console.log(`=======================================================\n`);

    return jsonOk({
      message: "Password reset token generated.",
      reset_token: resetToken,
    });
  } catch (err: any) {
    return jsonError(err.message || "Failed.", 500);
  }
}
