// POST /api/auth/resend-otp
import { NextRequest } from "next/server";
import { dbFindUserById, dbUpdateUser } from "@/lib/db";
import { getUserIdFromRequest, jsonError, jsonOk } from "@/lib/auth-helpers";

export async function POST(req: NextRequest) {
  try {
    const userId = getUserIdFromRequest(req);
    if (!userId) return jsonError("Not authenticated.", 401);

    const user = dbFindUserById(userId);
    if (!user) return jsonError("User not found.", 404);

    if (user.is_email_verified) {
      return jsonOk({ message: "Account is already verified." });
    }

    const newOtp = String(Math.floor(100000 + Math.random() * 900000));
    dbUpdateUser(userId, { verification_code: newOtp });

    console.log(`\n=======================================================`);
    console.log(`⚡ [GROWVIA RESEND OTP] New code for ${user.email}: ${newOtp}`);
    console.log(`=======================================================\n`);

    return jsonOk({
      dev_otp: newOtp,
      message: `New verification code: ${newOtp}`,
    });
  } catch (err: any) {
    return jsonError(err.message || "Failed.", 500);
  }
}
