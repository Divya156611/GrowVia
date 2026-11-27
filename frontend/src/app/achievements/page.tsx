"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Award,
  Star,
  Flame,
  Zap,
  ShieldCheck,
  CheckCircle2,
  Lock,
  Share2,
  ExternalLink,
  Trophy,
  Medal,
  BookOpen,
  Calendar,
  Sparkles,
  Copy
} from "lucide-react";
import Navbar from "@/components/Navbar";
import RouteGuard from "@/components/RouteGuard";
import { fetchApi } from "@/lib/api";
import { useToast } from "@/components/ToastContext";

export default function AchievementsPage() {
  const { toast } = useToast();

  const [data, setData] = useState<any | null>(null);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [timeframe, setTimeframe] = useState<"weekly" | "monthly" | "yearly">("weekly");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAchievements();
  }, []);

  useEffect(() => {
    loadLeaderboard(timeframe);
  }, [timeframe]);

  const loadAchievements = async () => {
    try {
      const res = await fetchApi("/api/achievements");
      setData(res);
    } catch {} finally {
      setLoading(false);
    }
  };

  const loadLeaderboard = async (tf: string) => {
    try {
      const res = await fetchApi(`/api/leaderboard?timeframe=${tf}`);
      setLeaderboard(res.podium || []);
    } catch {}
  };

  const copyCertLink = (certCode: string) => {
    const url = `${window.location.origin}/verify/${certCode}`;
    navigator.clipboard.writeText(url);
    toast.success("Verification link copied to clipboard!");
  };

  return (
    <RouteGuard>
      <div className="min-h-screen bg-[#FAF9F6] text-[#18181B] selection:bg-[#A3E635] selection:text-[#18181B] pb-20">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        {/* Header Hero Banner */}
        <div className="bg-white border-[2px] border-[#18181B] rounded-2xl shadow-[6px_6px_0px_#18181B] p-6 sm:p-8">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#A3E635]/30 border border-[#18181B] text-xs font-heading font-bold mb-2">
                <Trophy className="w-3.5 h-3.5 text-[#18181B]" />
                GrowVia Campus Recognition System
              </div>
              <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-[#18181B] tracking-tight">
                Achievements, Credentials & Trust Podium
              </h1>
              <p className="font-body text-xs sm:text-sm text-[#18181B]/70 mt-1 max-w-xl">
                Earn verifiable skill credentials, climb the university leaderboard, and showcase your peer mentorship impact.
              </p>
            </div>

            {/* User Level, XP & Streaks Strip */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="p-4 rounded-xl bg-[#FAF9F6] border-[1.5px] border-[#18181B] shadow-[2.5px_2.5px_0px_#18181B] text-center min-w-[120px]">
                <div className="font-heading font-bold text-[10px] uppercase text-[#18181B]/60">Rank Level</div>
                <div className="font-mono font-extrabold text-2xl text-[#8B5CF6] mt-0.5">
                  Lvl {data?.level ?? 1}
                </div>
                <div className="font-mono text-[10px] text-[#18181B]/60 font-semibold">{data?.xp ?? 0} XP</div>
              </div>

              <div className="p-4 rounded-xl bg-[#FAF9F6] border-[1.5px] border-[#18181B] shadow-[2.5px_2.5px_0px_#18181B] text-center min-w-[120px]">
                <div className="font-heading font-bold text-[10px] uppercase text-[#18181B]/60">Learning Streak</div>
                <div className="font-mono font-extrabold text-2xl text-amber-500 mt-0.5 flex items-center justify-center gap-1">
                  <Flame className="w-5 h-5 fill-amber-500" />
                  {data?.learning_streak ?? 1}
                </div>
                <div className="font-heading text-[10px] text-[#18181B]/60 font-semibold">Days Active</div>
              </div>

              <div className="p-4 rounded-xl bg-[#FAF9F6] border-[1.5px] border-[#18181B] shadow-[2.5px_2.5px_0px_#18181B] text-center min-w-[120px]">
                <div className="font-heading font-bold text-[10px] uppercase text-[#18181B]/60">Teaching Streak</div>
                <div className="font-mono font-extrabold text-2xl text-[#8B5CF6] mt-0.5 flex items-center justify-center gap-1">
                  <Star className="w-5 h-5 fill-[#8B5CF6]" />
                  {data?.teaching_streak ?? 0}
                </div>
                <div className="font-heading text-[10px] text-[#18181B]/60 font-semibold">Sessions Taught</div>
              </div>
            </div>
          </div>
        </div>

        {/* 8 Unlockable Skill Badges */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-heading font-extrabold text-lg text-[#18181B] flex items-center gap-2">
              <Medal className="w-5 h-5 text-[#A3E635]" />
              8 Unlockable Skill & Trust Badges
            </h2>
            <span className="font-mono text-xs font-bold text-[#8B5CF6]">
              {data?.badges ? data.badges.filter((b: any) => b.unlocked).length : 0} / 8 Unlocked
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {data?.badges?.map((badge: any) => {
              const isUnlocked = badge.unlocked;
              return (
                <div
                  key={badge.key}
                  className={`bento-card p-5 flex flex-col justify-between transition-all ${
                    isUnlocked ? "bg-white" : "bg-[#FAF9F6]/60 opacity-60"
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between mb-3">
                      <div className="w-12 h-12 rounded-xl bg-[#FAF9F6] border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] flex items-center justify-center text-2xl">
                        {badge.icon}
                      </div>
                      {isUnlocked ? (
                        <span className="px-2 py-0.5 rounded-full bg-[#A3E635] border border-[#18181B] text-[10px] font-heading font-bold text-[#18181B]">
                          Unlocked ✓
                        </span>
                      ) : (
                        <span className="p-1 rounded-md bg-gray-200 text-gray-500">
                          <Lock className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </div>

                    <h3 className="font-heading font-extrabold text-sm text-[#18181B]">
                      {badge.title}
                    </h3>
                    <p className="font-body text-xs text-[#18181B]/75 mt-1 leading-relaxed">
                      {badge.description}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#18181B]/15 font-mono text-[10px] text-[#8B5CF6] font-bold">
                    {isUnlocked ? "Verified on GrowVia Chain" : "Criteria Pending"}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Verifiable Certificates of Completion */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-heading font-extrabold text-lg text-[#18181B] flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#8B5CF6]" />
              Official Certificates of Completion
            </h2>
            <span className="font-body text-xs text-[#18181B]/60">
              Each certificate is permanently cryptographically verifiable
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {data?.certificates?.map((cert: any) => (
              <div
                key={cert.cert_code}
                className="bento-card p-6 bg-white border-[2px] border-[#18181B] space-y-4"
              >
                <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#18181B]/15">
                  <div>
                    <span className="font-mono font-bold text-xs px-2 py-0.5 rounded-md bg-[#8B5CF6]/20 border border-[#18181B] text-[#18181B]">
                      {cert.cert_code}
                    </span>
                    <h3 className="font-heading font-extrabold text-base text-[#18181B] mt-2">
                      {cert.title}
                    </h3>
                    <p className="font-body text-xs text-[#18181B]/70 mt-0.5">
                      Issued: {cert.issued_at} • Grade: {cert.grade}
                    </p>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-[#A3E635] border-[1.5px] border-[#18181B] shadow-[2.5px_2.5px_0px_#18181B] flex items-center justify-center text-xl shrink-0">
                    📜
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <Link
                    href={`/verify/${cert.cert_code}`}
                    className="bento-btn-lime px-3.5 py-1.5 text-xs flex items-center gap-1.5"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Public Verification Page
                  </Link>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => copyCertLink(cert.cert_code)}
                      className="bento-btn-white px-3 py-1.5 text-xs flex items-center gap-1"
                    >
                      <Copy className="w-3 h-3" /> Copy Link
                    </button>
                    <a
                      href={`https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&name=${encodeURIComponent(
                        cert.title
                      )}&organizationName=GrowVia&issueYear=2026&certId=${cert.cert_code}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bento-btn-white px-3 py-1.5 text-xs flex items-center gap-1 text-[#0A66C2]"
                    >
                      <Share2 className="w-3 h-3" /> Add to LinkedIn
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Campus Leaderboard Podium */}
        <div className="bento-card p-6 sm:p-8 bg-white space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-heading font-extrabold text-xl text-[#18181B] flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-500 fill-amber-500" />
                Campus Mentorship Podium
              </h2>
              <p className="font-body text-xs text-[#18181B]/70 mt-0.5">
                Students ranked by XP earned through teaching, learning streaks & circle contributions
              </p>
            </div>

            <div className="flex items-center p-1 rounded-xl bg-[#FAF9F6] border border-[#18181B]">
              {(["weekly", "monthly", "yearly"] as const).map((tf) => (
                <button
                  key={tf}
                  onClick={() => setTimeframe(tf)}
                  className={`px-3 py-1 rounded-lg font-heading font-bold text-xs uppercase tracking-wider transition-all ${
                    timeframe === tf
                      ? "bg-[#18181B] text-white shadow-[1px_1px_0px_#18181B]"
                      : "text-[#18181B]/60 hover:text-[#18181B]"
                  }`}
                >
                  {tf}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            {leaderboard.length === 0 ? (
              <div className="bento-card-flat p-8 text-center bg-[#FAF9F6]">
                <Trophy className="w-8 h-8 text-[#18181B]/40 mx-auto mb-2" />
                <p className="font-heading font-bold text-sm text-[#18181B]">Leaderboard is waiting for champions</p>
                <p className="font-body text-xs text-[#18181B]/60 mt-0.5 max-w-sm mx-auto">
                  Be the first to share a study tip, complete a session, or earn Sparks this week!
                </p>
                <Link href="/discover" className="bento-btn-lime px-4 py-2 text-xs inline-block mt-4">
                  Explore Discover & Circles
                </Link>
              </div>
            ) : (
              leaderboard.map((student) => {
                const isFirst = student.rank === 1;
                const isSecond = student.rank === 2;
                const isThird = student.rank === 3;
                const rankIcon = isFirst ? "🥇" : isSecond ? "🥈" : isThird ? "🥉" : `#${student.rank}`;

                return (
                  <div
                    key={student.rank}
                    className={`p-3.5 rounded-xl border-[1.5px] border-[#18181B] flex items-center justify-between gap-4 transition-all ${
                      isFirst
                        ? "bg-[#A3E635]/30 shadow-[3px_3px_0px_#18181B]"
                        : isSecond
                        ? "bg-[#FAF9F6] shadow-[2.5px_2.5px_0px_#18181B]"
                        : "bg-white shadow-[2px_2px_0px_#18181B]/40"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="font-heading font-black text-lg w-8 text-center shrink-0">
                        {rankIcon}
                      </span>
                      <img
                        src={student.avatar}
                        alt={student.name}
                        className="w-10 h-10 rounded-xl border border-[#18181B] object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="font-heading font-bold text-xs text-[#18181B] truncate">
                          {student.name}
                        </div>
                        <div className="font-body text-[11px] text-[#18181B]/60 truncate">
                          {student.college} • Lvl {student.level}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 shrink-0 text-right">
                      <div>
                        <div className="font-mono font-bold text-xs text-[#18181B]">
                          {student.xp} XP
                        </div>
                        <div className="font-mono text-[10px] text-[#8B5CF6] font-semibold">
                          {student.sparks} ⚡ Sparks
                        </div>
                      </div>
                      <div className="hidden sm:block font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-white border border-[#18181B]">
                        🛡️ {student.reliability}%
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </main>
    </div>
  </RouteGuard>
);
}
