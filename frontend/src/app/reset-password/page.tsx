"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Lock, ArrowRight, ArrowLeft } from "lucide-react";
import { fetchApi } from "@/lib/api";
import { useToast } from "@/components/ToastContext";

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();

  const [token, setToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const t = searchParams.get("token");
    if (t) setToken(t);
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.warning("Passwords do not match");
      return;
    }

    setLoading(true);
    try {
      const res = await fetchApi("/api/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({ token, new_password: newPassword }),
      });
      toast.success(res.message || "Password updated successfully!");
      router.push("/login");
    } catch (err: any) {
      toast.error(err.message || "Failed to reset password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white border-[2px] border-[#18181B] rounded-2xl shadow-[6px_6px_0px_#18181B] p-6 sm:p-8">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block font-heading font-bold text-xs text-[#18181B] mb-1">
            Security Reset Token
          </label>
          <input
            type="text"
            required
            placeholder="RESET-DEMO-TOKEN-2026"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border-[1.5px] border-[#18181B] text-xs font-mono text-[#18181B] focus:outline-none focus:ring-2 focus:ring-[#8B5CF6] shadow-[2px_2px_0px_#18181B]/30"
          />
        </div>

        <div>
          <label className="block font-heading font-bold text-xs text-[#18181B] mb-1">
            New Password
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-[#18181B]/40 absolute left-3.5 top-3" />
            <input
              type="password"
              required
              placeholder="••••••••••••"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full pl-10 pr-3 py-2.5 rounded-xl border-[1.5px] border-[#18181B] text-xs font-body text-[#18181B] focus:outline-none focus:ring-2 focus:ring-[#8B5CF6] shadow-[2px_2px_0px_#18181B]/30"
            />
          </div>
        </div>

        <div>
          <label className="block font-heading font-bold text-xs text-[#18181B] mb-1">
            Confirm New Password
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-[#18181B]/40 absolute left-3.5 top-3" />
            <input
              type="password"
              required
              placeholder="••••••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full pl-10 pr-3 py-2.5 rounded-xl border-[1.5px] border-[#18181B] text-xs font-body text-[#18181B] focus:outline-none focus:ring-2 focus:ring-[#8B5CF6] shadow-[2px_2px_0px_#18181B]/30"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bento-btn-lime py-3 text-xs flex items-center justify-center gap-2 mt-2"
        >
          {loading ? "Updating..." : "Update Password & Sign In"}
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </form>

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
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen bg-[#FAF9F6] flex flex-col justify-center py-12 sm:px-6 lg:px-8 selection:bg-[#A3E635] selection:text-[#18181B]">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Link href="/" className="inline-flex items-center gap-2">
          <div className="w-12 h-12 rounded-xl bg-[#A3E635] border-[2px] border-[#18181B] shadow-[3px_3px_0px_#18181B] flex items-center justify-center font-heading font-black text-2xl">
            ⚡
          </div>
        </Link>
        <h2 className="mt-4 font-heading font-extrabold text-3xl tracking-tight text-[#18181B]">
          Set New Password
        </h2>
        <p className="mt-1 font-body text-xs text-[#18181B]/70">
          Choose a strong password with at least 8 characters
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0">
        <Suspense fallback={<div className="text-center font-heading text-xs">Loading reset form...</div>}>
          <ResetPasswordForm />
        </Suspense>
      </div>
    </div>
  );
}
