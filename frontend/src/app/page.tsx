"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useRouter } from "next/navigation";
import { getToken, getUser } from "@/lib/api";
import AuthScreen from "@/components/AuthScreen";

export default function RootPage() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const token = getToken();
    const user = getUser();

    if (token && user) {
      if (!user.is_email_verified) {
        router.replace("/login?tab=verify");
      } else if (!user.onboarded) {
        router.replace("/onboarding");
      } else {
        router.replace("/dashboard");
      }
    } else {
      setChecking(false);
    }
  }, [router]);

  if (checking) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center font-heading font-bold text-xs text-[#18181B]">
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white border-[1.5px] border-[#18181B] shadow-[3px_3px_0px_#18181B]">
          <span className="w-2.5 h-2.5 rounded-full bg-[#A3E635] animate-ping" />
          Loading GrowVia ⚡...
        </div>
      </div>
    );
  }

  // Mandatory Authentication Entry Gate
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FAF9F6]" />}>
      <AuthScreen initialTab="login" />
    </Suspense>
  );
}
