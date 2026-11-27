"use client";

import React, { Suspense } from "react";
import AuthScreen from "@/components/AuthScreen";

export default function SignupPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FAF9F6]" />}>
      <AuthScreen initialTab="signup" />
    </Suspense>
  );
}
