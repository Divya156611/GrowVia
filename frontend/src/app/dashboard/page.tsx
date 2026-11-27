"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Zap,
  Clock,
  CheckCircle2,
  ShieldCheck,
  Flame,
  Star,
  ArrowRight,
  Video,
  MessageSquare,
  Sparkles,
  BookOpen,
  Calendar,
  AlertCircle,
  TrendingUp,
  UserCheck,
  ChevronRight,
  Copy,
  Users
} from "lucide-react";
import Navbar from "@/components/Navbar";
import RouteGuard from "@/components/RouteGuard";
import ProfileModal from "@/components/ProfileModal";
import { fetchApi, getUser } from "@/lib/api";
import { useToast } from "@/components/ToastContext";

export default function DashboardPage() {
  const router = useRouter();
  const { toast } = useToast();

  const [stats, setStats] = useState<any>(null);
  const [nextActions, setNextActions] = useState<any[]>([]);
  const [matches, setMatches] = useState<any[]>([]);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  // Email verification inline modal
  const [verifyModalOpen, setVerifyModalOpen] = useState(false);
  const [otpCode, setOtpCode] = useState("849201");

  // ID verification inline modal
  const [idModalOpen, setIdModalOpen] = useState(false);
  const [studentCardUrl, setStudentCardUrl] = useState("https://images.unsplash.com/photo-1544717305-2782549b5136?w=400");

  useEffect(() => {
    loadDashboard();
    const handleUserUpdate = () => {
      const u = getUser();
      setCurrentUser(u);
      loadDashboard();
    };
    window.addEventListener("growvia_user_updated", handleUserUpdate);
    return () => {
      window.removeEventListener("growvia_user_updated", handleUserUpdate);
    };
  }, []);

  const loadDashboard = async () => {
    try {
      const user = getUser();
      setCurrentUser(user);

      const [statsRes, actionsRes, matchesRes] = await Promise.all([
        fetchApi("/api/dashboard/stats"),
        fetchApi("/api/dashboard/next-actions"),
        fetchApi("/api/dashboard/recommended-matches"),
      ]);

      setStats(statsRes);
      setNextActions(actionsRes || []);
      setMatches(matchesRes || []);
    } catch (err: any) {
      console.warn("API notice:", err);
      const u = getUser();
      setStats({
        sparks_balance: u?.sparks_balance ?? 2,
        weekly_hours: 0.0,
        roadmap_completion_pct: 0.0,
        reliability_score: u?.reliability_score ?? 100.0,
        learning_streak: 1,
        teaching_streak: 0,
        xp: u?.xp ?? 0,
        level: u?.level ?? 1,
        is_email_verified: u?.is_email_verified ?? true,
        is_id_verified: u?.is_id_verified ?? false,
        upcoming_sessions: [],
        recent_badges: [],
      });
      setMatches([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyInviteLink = () => {
    const url = typeof window !== "undefined" ? `${window.location.origin}/signup` : "https://growvia.edu/signup";
    navigator.clipboard.writeText(url);
    toast.success("Invite link copied to clipboard! Share with your classmates.");
  };

  const handleConfirmSession = async (sessionId: number) => {
    try {
      await fetchApi(`/api/sessions/${sessionId}/confirm`, { method: "POST" });
      toast.success("Session confirmed! Reliability score boosted.");
      loadDashboard();
    } catch {
      toast.error("Failed to confirm session");
    }
  };

  const handleVerifyEmail = async () => {
    try {
      const res = await fetchApi("/api/auth/verify-email", {
        method: "POST",
        body: JSON.stringify({ code: otpCode }),
      });
      toast.success(res.message || "Email verified! +50 XP");
      setVerifyModalOpen(false);
      loadDashboard();
    } catch (err: any) {
      toast.error(err.message || "Failed to verify email");
    }
  };

  const handleVerifyId = async () => {
    try {
      const res = await fetchApi("/api/auth/verify-id", {
        method: "POST",
        body: JSON.stringify({
          student_id_card_url: studentCardUrl,
          college_name: currentUser?.college_name || "UC Berkeley",
        }),
      });
      toast.success(res.message || "Student ID verified! +100 XP");
      setIdModalOpen(false);
      loadDashboard();
    } catch (err: any) {
      toast.error(err.message || "Failed to verify student ID");
    }
  };

  return (
    <RouteGuard>
      <div className="min-h-screen bg-[#FAF9F6] text-[#18181B] selection:bg-[#A3E635] selection:text-[#18181B] pb-20">
        <Navbar />

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
          {/* Personalized Welcome Banner */}
          <div className="bg-white border-[2px] border-[#18181B] rounded-2xl shadow-[6px_6px_0px_#18181B] p-6 sm:p-8">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-[#18181B] tracking-tight">
                    Welcome back, {currentUser?.full_name || "Scholar"} ⚡
                  </h1>
                  {stats?.is_email_verified && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#A3E635]/30 border-[1.5px] border-[#18181B] font-heading font-bold text-xs text-[#18181B]">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Verified Scholar
                    </span>
                  )}
                  {stats?.is_id_verified && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#8B5CF6]/20 border-[1.5px] border-[#18181B] font-heading font-bold text-xs text-[#18181B]">
                      🎓 Campus ID Verified
                    </span>
                  )}
                  <button
                    onClick={() => setProfileModalOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] hover:shadow-[3px_3px_0px_#A3E635] font-heading font-bold text-xs text-[#18181B] transition-all"
                  >
                    ✏️ Edit Profile
                  </button>
                </div>
                <p className="font-body text-xs sm:text-sm text-[#18181B]/70 font-medium">
                  {currentUser?.college_name || "Campus Scholar"} • {currentUser?.major || "Lifelong Learner"}
                </p>
              </div>

              {/* Streaks & Progress Pill Group */}
              <div className="flex flex-wrap items-center gap-3">
                {/* Learning Streak */}
                <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#FAF9F6] border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B]">
                  <Flame className="w-5 h-5 text-amber-500 fill-amber-500" />
                  <div>
                    <div className="font-mono font-bold text-xs text-[#18181B]">
                      {stats?.learning_streak ?? 1} Days
                    </div>
                    <div className="text-[10px] font-heading font-semibold text-[#18181B]/60">Learning Streak</div>
                  </div>
                </div>

                {/* Teaching Streak */}
                <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#FAF9F6] border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B]">
                  <Star className="w-5 h-5 text-[#8B5CF6] fill-[#8B5CF6]" />
                  <div>
                    <div className="font-mono font-bold text-xs text-[#18181B]">
                      {stats?.teaching_streak ?? 0} Days
                    </div>
                    <div className="text-[10px] font-heading font-semibold text-[#18181B]/60">Teaching Streak</div>
                  </div>
                </div>

                {/* Profile Completion Bar */}
                <div className="p-3 rounded-xl bg-[#FAF9F6] border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] min-w-[140px]">
                  <div className="flex justify-between text-[11px] font-heading font-bold text-[#18181B] mb-1">
                    <span>Profile Strength</span>
                    <span className="font-mono">{currentUser?.onboarded ? "100%" : "60%"}</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#18181B]/15 overflow-hidden border border-[#18181B]">
                    <div className="h-full bg-[#A3E635]" style={{ width: currentUser?.onboarded ? "100%" : "60%" }} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 4 Key Metric Cards (Tactile Neo-Bento) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Metric 1: Sparks */}
            <div className="bento-card p-5 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="font-heading font-bold text-xs uppercase tracking-wider text-[#18181B]/60">Skill Credits</span>
                <div className="p-2 rounded-xl bg-[#A3E635] border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B]">
                  <Zap className="w-4 h-4 fill-[#18181B] text-[#18181B]" />
                </div>
              </div>
              <div className="mt-4">
                <div className="font-mono font-extrabold text-3xl text-[#18181B]">
                  {stats?.sparks_balance ?? 2} ⚡
                </div>
                <p className="font-body text-[11px] text-[#18181B]/70 mt-1">
                  Sparks available to book 1-on-1 mentorship
                </p>
              </div>
            </div>

            {/* Metric 2: Weekly Hours */}
            <div className="bento-card p-5 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="font-heading font-bold text-xs uppercase tracking-wider text-[#18181B]/60">Weekly Learning</span>
                <div className="p-2 rounded-xl bg-[#8B5CF6] text-white border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B]">
                  <Clock className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-4">
                <div className="font-mono font-extrabold text-3xl text-[#18181B]">
                  {stats?.weekly_hours ?? 0.0} hrs
                </div>
                <p className="font-body text-[11px] text-[#18181B]/70 mt-1">
                  Target: 6 hrs/week
                </p>
              </div>
            </div>

            {/* Metric 3: Roadmap Completion */}
            <div className="bento-card p-5 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="font-heading font-bold text-xs uppercase tracking-wider text-[#18181B]/60">Roadmap Progress</span>
                <div className="p-2 rounded-xl bg-[#F59E0B] text-[#18181B] border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B]">
                  <TrendingUp className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-4">
                <div className="font-mono font-extrabold text-3xl text-[#18181B]">
                  {stats?.roadmap_completion_pct ?? 0.0}%
                </div>
                <p className="font-body text-[11px] text-[#18181B]/70 mt-1">
                  Active curriculum milestones
                </p>
              </div>
            </div>

            {/* Metric 4: Reliability Score */}
            <div className="bento-card p-5 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="font-heading font-bold text-xs uppercase tracking-wider text-[#18181B]/60">Trust & Reliability</span>
                <div className="p-2 rounded-xl bg-white border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B]">
                  <ShieldCheck className="w-4 h-4 text-[#8B5CF6]" />
                </div>
              </div>
              <div className="mt-4">
                <div className="font-mono font-extrabold text-3xl text-[#18181B]">
                  {stats?.reliability_score ?? 100.0}%
                </div>
                <p className="font-body text-[11px] text-[#18181B]/70 mt-1">
                  Zero strikes • Starting trust score
                </p>
              </div>
            </div>
          </div>

          {/* Suggested Next Actions Strip */}
          {nextActions.length > 0 && (
            <div className="space-y-3">
              <h2 className="font-heading font-extrabold text-lg text-[#18181B] flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#8B5CF6]" />
                Suggested Next Actions
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {nextActions.map((action, i) => (
                  <div
                    key={i}
                    className="bento-card p-4 flex flex-col justify-between gap-3"
                  >
                    <div>
                      <h3 className="font-heading font-bold text-sm text-[#18181B] leading-snug">{action.title}</h3>
                      <p className="font-body text-xs text-[#18181B]/75 mt-1 leading-relaxed">{action.subtitle}</p>
                    </div>
                    <div>
                      {action.id === "verify_email" ? (
                        <button
                          onClick={() => setVerifyModalOpen(true)}
                          className="bento-btn-lime px-4 py-1.5 text-xs inline-flex items-center gap-1"
                        >
                          {action.action_text}
                        </button>
                      ) : action.id === "verify_id" ? (
                        <button
                          onClick={() => setIdModalOpen(true)}
                          className="bento-btn-lime px-4 py-1.5 text-xs inline-flex items-center gap-1"
                        >
                          {action.action_text}
                        </button>
                      ) : (
                        <Link
                          href={action.action_link}
                          className="bento-btn-lime px-4 py-1.5 text-xs inline-flex items-center gap-1"
                        >
                          {action.action_text}
                        </Link>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Upcoming Sessions & Active Exchanges */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-heading font-extrabold text-lg text-[#18181B] flex items-center gap-2">
                <Video className="w-4 h-4 text-[#A3E635]" />
                Active & Upcoming Sessions
              </h2>
              <Link
                href="/discover"
                className="text-xs font-heading font-bold text-[#8B5CF6] hover:underline flex items-center gap-1"
              >
                Book New Session →
              </Link>
            </div>

            {!stats?.upcoming_sessions || stats.upcoming_sessions.length === 0 ? (
              <div className="bento-card-flat p-8 text-center bg-white">
                <Calendar className="w-8 h-8 text-[#18181B]/40 mx-auto mb-2" />
                <p className="font-heading font-bold text-sm text-[#18181B]">No active sessions yet</p>
                <p className="font-body text-xs text-[#18181B]/60 mt-0.5">Explore Discover to book your first peer exchange!</p>
                <Link href="/discover" className="bento-btn-lime px-4 py-2 text-xs inline-flex items-center gap-1.5 mt-4">
                  Find Mentors & Explore Discover →
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {stats.upcoming_sessions.map((sess: any) => (
                  <div
                    key={sess.id}
                    className="bento-card p-5 bg-white flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3.5">
                      <img
                        src={sess.peer_avatar}
                        alt={sess.peer_name}
                        className="w-12 h-12 rounded-xl border-[1.5px] border-[#18181B] object-cover shadow-[2px_2px_0px_#18181B]"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-heading font-extrabold text-sm text-[#18181B]">{sess.title}</span>
                          {sess.status === "active" ? (
                            <span className="px-2 py-0.5 rounded-full bg-[#A3E635] border border-[#18181B] font-mono text-[10px] font-bold text-[#18181B] flex items-center gap-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-700 animate-ping" />
                              Live Room Active
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full bg-amber-100 border border-[#18181B] font-mono text-[10px] font-bold text-amber-900">
                              Scheduled
                            </span>
                          )}
                        </div>
                        <div className="font-body text-xs text-[#18181B]/70 mt-0.5">
                          With <strong>{sess.peer_name}</strong> ({sess.peer_college}) • {sess.skill_name}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 w-full md:w-auto justify-end">
                      {sess.status === "scheduled" && (
                        <button
                          onClick={() => handleConfirmSession(sess.id)}
                          className="bento-btn-white px-3.5 py-2 text-xs"
                        >
                          Confirm Session
                        </button>
                      )}
                      <Link
                        href={`/room/${sess.id}`}
                        className="bento-btn-lime px-4 py-2 text-xs flex items-center gap-1.5"
                      >
                        <Video className="w-3.5 h-3.5" />
                        Enter Room →
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Top Recommended Matches (with Direct Swap Indicator) */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-heading font-extrabold text-lg text-[#18181B] flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-[#8B5CF6]" />
                Top Recommended Matches
              </h2>
              <Link
                href="/discover"
                className="text-xs font-heading font-bold text-[#8B5CF6] hover:underline flex items-center gap-1"
              >
                View All Mentors →
              </Link>
            </div>

            {matches.length === 0 ? (
              <div className="bento-card-flat p-8 text-center bg-white">
                <Users className="w-8 h-8 text-[#8B5CF6] mx-auto mb-2" />
                <p className="font-heading font-bold text-sm text-[#18181B]">No peer matches yet</p>
                <p className="font-body text-xs text-[#18181B]/60 mt-1 max-w-md mx-auto">
                  Share your GrowVia invite link with classmates to start swapping skills!
                </p>
                <div className="mt-4 flex items-center justify-center gap-3">
                  <button
                    onClick={handleCopyInviteLink}
                    className="bento-btn-lime px-4 py-2 text-xs inline-flex items-center gap-1.5"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    Copy Invite Link
                  </button>
                  <Link href="/discover" className="bento-btn-white px-4 py-2 text-xs inline-flex items-center gap-1.5">
                    Browse Discover
                  </Link>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {matches.map((match) => (
                  <div key={match.id} className="bento-card p-5 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-3">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={match.avatar}
                            alt={match.name}
                            className="w-10 h-10 rounded-xl border-[1.5px] border-[#18181B] object-cover shadow-[2px_2px_0px_#18181B]"
                          />
                          <div>
                            <h3 className="font-heading font-bold text-xs text-[#18181B]">{match.name}</h3>
                            <p className="font-body text-[11px] text-[#18181B]/60 truncate max-w-[130px]">{match.college}</p>
                          </div>
                        </div>

                        {match.is_direct_swap && (
                          <span className="px-2 py-0.5 rounded-full bg-[#A3E635] border border-[#18181B] text-[10px] font-heading font-bold text-[#18181B]">
                            🔄 Direct Swap
                          </span>
                        )}
                      </div>

                      <p className="font-body text-xs text-[#18181B]/80 line-clamp-2 leading-relaxed mb-3">
                        {match.bio}
                      </p>

                      <div className="space-y-1.5 text-xs">
                        <div>
                          <span className="font-heading font-bold text-[#18181B]/60 text-[10px] uppercase">Teaches: </span>
                          <span className="font-body font-semibold text-[#18181B] text-[11px]">
                            {match.teaches.slice(0, 3).join(", ")}
                          </span>
                        </div>
                        <div>
                          <span className="font-heading font-bold text-[#18181B]/60 text-[10px] uppercase">Wants: </span>
                          <span className="font-body font-semibold text-[#8B5CF6] text-[11px]">
                            {match.wants.slice(0, 3).join(", ")}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 pt-3 border-t-[1.5px] border-[#18181B]/15 flex items-center justify-between">
                      <div className="font-mono text-xs font-bold text-[#18181B]">
                        🛡️ {match.reliability}%
                      </div>
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/chat`}
                          className="bento-btn-white p-2 text-xs"
                          title="Direct Safe Chat"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                        </Link>
                        <Link
                          href={`/discover`}
                          className="bento-btn-lime px-3 py-1.5 text-xs flex items-center gap-1"
                        >
                          <Zap className="w-3 h-3 fill-current" /> Book (1 Spark)
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Achievements & Badges */}
          <div className="p-6 rounded-2xl bg-white border-[2px] border-[#18181B] shadow-[6px_6px_0px_#18181B]">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-heading font-extrabold text-base text-[#18181B] flex items-center gap-2">
                <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                Recent Achievements & Earned Badges
              </h2>
              <Link
                href="/achievements"
                className="text-xs font-heading font-bold text-[#8B5CF6] hover:underline"
              >
                View Badges & Credentials →
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { icon: "⚡", title: "Welcome Sparks", desc: "2 Starting ⚡ Sparks credited" },
                { icon: "🛡️", title: "Trusted Scholar", desc: "100% Starting Reliability Score" },
                { icon: "✨", title: "Account Verified", desc: "Email verified & secured" },
                { icon: "🎯", title: "Target Set", desc: "Curriculum roadmap ready" },
              ].map((badge, i) => (
                <div
                  key={i}
                  className="p-3.5 rounded-xl bg-[#FAF9F6] border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] flex items-center gap-2.5"
                >
                  <span className="text-2xl">{badge.icon}</span>
                  <div className="min-w-0">
                    <div className="font-heading font-bold text-xs text-[#18181B] truncate">{badge.title}</div>
                    <div className="font-body text-[10px] text-[#18181B]/60 truncate">{badge.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </main>

        {/* Inline Email Verification Modal */}
        {verifyModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#18181B]/60 backdrop-blur-sm animate-in fade-in duration-150">
            <div className="bg-white border-[2px] border-[#18181B] rounded-2xl shadow-[6px_6px_0px_#18181B] max-w-sm w-full p-6 animate-in zoom-in-95 duration-150">
              <h3 className="font-heading font-extrabold text-lg text-[#18181B] mb-1">Verify Student Email</h3>
              <p className="font-body text-xs text-[#18181B]/70 mb-4">
                Enter the 6-digit OTP code sent to your campus inbox.
              </p>
              <input
                type="text"
                maxLength={6}
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                className="w-full text-center tracking-[0.5em] font-mono font-bold text-lg py-2.5 rounded-xl border-[1.5px] border-[#18181B] mb-4 focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]"
              />
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setVerifyModalOpen(false)}
                  className="bento-btn-white px-3.5 py-2 text-xs"
                >
                  Cancel
                </button>
                <button
                  onClick={handleVerifyEmail}
                  className="bento-btn-lime px-4 py-2 text-xs"
                >
                  Verify (+50 XP)
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Inline Student ID Upload Modal */}
        {idModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#18181B]/60 backdrop-blur-sm animate-in fade-in duration-150">
            <div className="bg-white border-[2px] border-[#18181B] rounded-2xl shadow-[6px_6px_0px_#18181B] max-w-md w-full p-6 animate-in zoom-in-95 duration-150">
              <h3 className="font-heading font-extrabold text-lg text-[#18181B] mb-1">Upload Student ID Card</h3>
              <p className="font-body text-xs text-[#18181B]/70 mb-4">
                Upload your official campus ID badge to gain verified student status and boost trust reliability.
              </p>
              <div className="p-3 rounded-xl border-[1.5px] border-[#18181B] bg-[#FAF9F6] mb-4">
                <img
                  src={studentCardUrl}
                  alt="student card preview"
                  className="w-full h-36 object-cover rounded-lg border border-[#18181B]"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setIdModalOpen(false)}
                  className="bento-btn-white px-3.5 py-2 text-xs"
                >
                  Cancel
                </button>
                <button
                  onClick={handleVerifyId}
                  className="bento-btn-lime px-4 py-2 text-xs"
                >
                  Confirm Verification (+100 XP)
                </button>
              </div>
            </div>
          </div>
        )}
        {/* Profile Modal */}
        <ProfileModal
          isOpen={profileModalOpen}
          onClose={() => setProfileModalOpen(false)}
          onSaved={(u) => {
            setCurrentUser(u);
            loadDashboard();
          }}
        />
      </div>
    </RouteGuard>
  );
}
