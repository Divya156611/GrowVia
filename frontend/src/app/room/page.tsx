"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import RouteGuard from "@/components/RouteGuard";
import { fetchApi } from "@/lib/api";

export default function RoomRedirect() {
  const router = useRouter();

  useEffect(() => {
    fetchApi("/api/dashboard/stats")
      .then((res) => {
        if (res.upcoming_sessions && res.upcoming_sessions.length > 0) {
          router.replace(`/room/${res.upcoming_sessions[0].id}`);
        } else {
          router.replace("/room/1");
        }
      })
      .catch(() => router.replace("/room/1"));
  }, [router]);

  return (
    <RouteGuard>
      <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center font-heading font-bold text-sm text-[#18181B]">
        Connecting to your live GrowVia learning room...
      </div>
    </RouteGuard>
  );
}
