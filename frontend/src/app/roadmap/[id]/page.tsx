"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { fetchApi } from "@/lib/api";
import Link from "next/link";

export default function PublicRoadmapPage() {
  const params = useParams();
  const [roadmap, setRoadmap] = useState<any | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchApi(`/api/roadmaps/public/${params.id}`)
      .then(setRoadmap)
      .catch((err: any) => setError(err.message || "Roadmap not found"));
  }, [params.id]);

  return (
    <main className="min-h-screen bg-[#FAF9F6] px-4 py-12">
      <div className="max-w-3xl mx-auto bg-white border-[2px] border-[#18181B] rounded-2xl shadow-[6px_6px_0px_#18181B] p-6 sm:p-8">
        {error ? (
          <p className="font-heading font-bold text-red-600">{error}</p>
        ) : !roadmap ? (
          <p className="font-heading font-bold">Loading roadmap progress...</p>
        ) : (
          <>
            <Link href="/plan" className="text-xs font-heading font-bold">← Back to GrowVia</Link>
            <h1 className="mt-4 text-2xl font-heading font-extrabold">{roadmap.title}</h1>
            <p className="mt-1 text-sm text-[#18181B]/70">Shared by {roadmap.owner_name}</p>
            <div className="mt-6 font-mono font-bold text-[#8B5CF6]">{roadmap.completion_percentage}% complete</div>
            <div className="mt-4 space-y-2">
              {(roadmap.modules || []).map((module: any, index: number) => (
                <div key={index} className="p-4 rounded-xl border border-[#18181B] bg-[#FAF9F6]">
                  <div className="font-heading font-bold text-sm">{module.title}</div>
                  {module.milestone && <div className="mt-1 text-xs text-[#18181B]/70">{module.milestone}</div>}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
