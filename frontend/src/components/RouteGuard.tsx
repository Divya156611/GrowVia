"use client";

import { useEffect, useState, ReactNode } from "react";
import { useRouter, usePathname } from "next/navigation";
import { getToken, getUser, setUser, fetchApi } from "@/lib/api";

interface RouteGuardProps {
  children: ReactNode;
}

export default function RouteGuard({ children }: RouteGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    // Public paths accessible without authentication
    const publicPaths = ["/login", "/signup", "/forgot-password", "/reset-password"];
    const isPublic =
      pathname === "/" ||
      publicPaths.some((p) => pathname.startsWith(p)) ||
      pathname.startsWith("/verify/");

    const token = getToken();
    const user = getUser();

    // 1. Unauthenticated Visitor
    if (!token || !user) {
      if (!isPublic) {
        setAuthorized(false);
        router.replace("/login");
        return;
      }
      setAuthorized(true);
      return;
    }

    // 2. Authenticated but Email NOT verified
    if (!user.is_email_verified) {
      if (pathname.startsWith("/login") || pathname.startsWith("/signup")) {
        setAuthorized(true);
        return;
      }
      setAuthorized(false);
      router.replace("/login?tab=verify");
      return;
    }

    // 3. Authenticated & Verified, but Onboarding NOT completed
    if (user.is_email_verified && !user.onboarded) {
      // Check live backend status in case onboarding finished in another turn/tab
      fetchApi("/api/auth/me")
        .then((live) => {
          if (live) {
            setUser(live);
            if (live.onboarded) {
              setAuthorized(true);
              if (pathname === "/onboarding") {
                router.replace("/dashboard");
              }
            }
          }
        })
        .catch(() => {});

      if (pathname === "/onboarding") {
        setAuthorized(true);
        return;
      }
      setAuthorized(false);
      router.replace("/onboarding");
      return;
    }

    // 4. Authenticated, Verified & Onboarded (Full Access)
    if (user.is_email_verified && user.onboarded) {
      if (pathname === "/login" || pathname === "/signup" || pathname === "/onboarding") {
        setAuthorized(false);
        router.replace("/dashboard");
        return;
      }
      setAuthorized(true);
      return;
    }

    setAuthorized(true);
  }, [pathname, router]);

  if (!authorized) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center font-heading font-bold text-xs text-[#18181B]">
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white border-[1.5px] border-[#18181B] shadow-[3px_3px_0px_#18181B]">
          <span className="w-2.5 h-2.5 rounded-full bg-[#A3E635] animate-ping" />
          Verifying GrowVia Session Security...
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
