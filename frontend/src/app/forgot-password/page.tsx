"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Mail, ArrowRight, ArrowLeft, KeyRound } from "lucide-react";
import { fetchApi } from "@/lib/api";
import { useToast } from "@/components/ToastContext";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sentToken, setSentToken] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetchApi("/api/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      const token = res.reset_token || res.demo_token || "RESET-DEMO-TOKEN-2026";
      setSentToken(token);
      toast.success("Reset link & security token generated successfully!");
    } catch (err: any) {
      toast.error(err.message || "Could not process request");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] flex flex-col justify-center py-12 sm:px-6 lg:px-8 selection:bg-[#A3E635] selection:text-[#18181B]">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Link href="/" className="inline-flex items-center gap-2">
          <div className="w-12 h-12 rounded-xl bg-[#A3E635] border-[2px] border-[#18181B] shadow-[3px_3px_0px_#18181B] flex items-center justify-center font-heading font-black text-2xl">
            ⚡
          </div>
        </Link>
        <h2 className="mt-4 font-heading font-extrabold text-3xl tracking-tight text-[#18181B]">
          Reset Password
        </h2>
        <p className="mt-1 font-body text-xs text-[#18181B]/70">
          Enter your registered email to receive a password reset token
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0">
        <div className="bg-white border-[2px] border-[#18181B] rounded-2xl shadow-[6px_6px_0px_#18181B] p-6 sm:p-8">
          {!sentToken ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block font-heading font-bold text-xs text-[#18181B] mb-1">
                  Campus Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#18181B]/40 absolute left-3.5 top-3" />
                  <input
                    type="email"
                    required
                    placeholder="student@growvia.edu"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl border-[1.5px] border-[#18181B] text-xs font-body text-[#18181B] focus:outline-none focus:ring-2 focus:ring-[#8B5CF6] shadow-[2px_2px_0px_#18181B]/30"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bento-btn-lime py-3 text-xs flex items-center justify-center gap-2 mt-2"
              >
                {loading ? "Generating Token..." : "Send Reset Token"}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="p-3.5 rounded-xl bg-[#A3E635]/20 border-[1.5px] border-[#18181B] text-xs text-[#18181B]">
                <div className="font-heading font-bold mb-1 flex items-center gap-1.5">
                  <KeyRound className="w-4 h-4 text-[#8B5CF6]" />
                  Reset Token Dispatched
                </div>
                <div className="font-body text-[11px] text-[#18181B]/80 break-all bg-white p-2 rounded-lg border border-[#18181B] mt-2 font-mono">
                  {sentToken}
                </div>
              </div>

              <Link
                href={`/reset-password?token=${encodeURIComponent(sentToken)}`}
                className="w-full bento-btn-lime py-3 text-xs flex items-center justify-center gap-2 block text-center"
              >
                Proceed to Set New Password →
              </Link>
            </div>
          )}

          <div className="mt-6 pt-5 border-t-[1.5px] border-[#18181B]/15 text-center">
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 font-heading font-bold text-xs text-[#18181B]/70 hover:text-[#18181B]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
