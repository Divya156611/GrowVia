"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Zap,
  ShieldCheck,
  Bell,
  User,
  LogOut,
  ChevronDown,
  LayoutDashboard,
  Search,
  Compass,
  Video,
  MessageSquare,
  Award,
  Sparkles,
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import { getUser, removeToken, fetchApi } from "@/lib/api";
import ReliabilityModal from "./ReliabilityModal";
import NotificationDrawer from "./NotificationDrawer";
import ProfileModal from "./ProfileModal";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [reliabilityOpen, setReliabilityOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const user = getUser();
    setCurrentUser(user);

    // Refresh user stats from /api/auth/me if logged in
    fetchApi("/api/auth/me")
      .then((res) => {
        if (res && res.id) {
          setCurrentUser(res);
        }
      })
      .catch(() => {});

    // Fetch unread notifications
    fetchApi("/api/notifications")
      .then((res) => setUnreadCount(res.unread_count || 0))
      .catch(() => {});

    const handleUserUpdate = () => {
      const u = getUser();
      setCurrentUser(u);
    };
    window.addEventListener("growvia_user_updated", handleUserUpdate);
    return () => {
      window.removeEventListener("growvia_user_updated", handleUserUpdate);
    };
  }, [pathname]);

  const handleLogout = () => {
    removeToken();
    router.push("/login");
  };

  const navItems = [
    { label: "My Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { label: "Peers & Communities", href: "/discover", icon: Search },
    { label: "AI Learning Path", href: "/plan", icon: Compass },
    { label: "Learning Room & AI Notes", href: "/room/1", icon: Video },
    { label: "Safe Chat", href: "/chat", icon: MessageSquare },
    { label: "Achievements & Trust", href: "/achievements", icon: Award },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b-[2px] border-[#18181B] shadow-[0px_4px_0px_#18181B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Top Status & Controls Bar */}
          <div className="flex items-center justify-between h-16 border-b-[1px] border-[#18181B]/10 gap-3">
            {/* Brand Logo */}
            <Link href="/dashboard" className="flex items-center gap-2 group">
              <div className="w-10 h-10 rounded-xl bg-[#A3E635] border-[1.5px] border-[#18181B] shadow-[2.5px_2.5px_0px_#18181B] flex items-center justify-center font-heading font-black text-xl text-[#18181B] group-hover:translate-x-[-1px] group-hover:translate-y-[-1px] group-hover:shadow-[4px_4px_0px_#18181B] transition-all">
                ⚡
              </div>
              <div className="flex flex-col">
                <span className="font-heading font-extrabold text-xl text-[#18181B] tracking-tight flex items-center gap-1">
                  GrowVia <span className="text-[#8B5CF6]">⚡</span>
                </span>
                <span className="text-[10px] font-heading font-bold text-[#18181B]/60 tracking-wider uppercase -mt-1">
                  Peer Skill Exchange
                </span>
              </div>
            </Link>

            {/* Status Pills */}
            <div className="flex items-center gap-2.5">
              {/* Sparks Balance Pill */}
              <div
                title="Your Spark Balance. Earn Sparks by teaching peers, spend to book mentorship!"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#A3E635] border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] cursor-default"
              >
                <Zap className="w-4 h-4 fill-[#18181B] text-[#18181B]" />
                <span className="font-mono font-bold text-xs text-[#18181B]">
                  {currentUser?.sparks_balance ?? 4} Sparks
                </span>
              </div>

              {/* Level & XP Pill */}
              <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B]">
                <Sparkles className="w-3.5 h-3.5 text-[#8B5CF6]" />
                <span className="font-mono font-bold text-xs text-[#18181B]">
                  Lvl {currentUser?.level ?? 3}
                </span>
                <span className="text-[10px] font-mono text-[#18181B]/60 font-semibold">
                  • {currentUser?.xp ?? 850} XP
                </span>
              </div>

              {/* Reliability Pill (Opens Breakdown Modal) */}
              <button
                onClick={() => setReliabilityOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FAF9F6] border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[3px_3px_0px_#18181B] transition-all"
              >
                <ShieldCheck className="w-4 h-4 text-[#8B5CF6]" />
                <span className="font-mono font-bold text-xs text-[#18181B]">
                  {currentUser?.reliability_score ?? 99}%
                </span>
                <span className="hidden md:inline text-[11px] font-heading font-semibold text-[#18181B]/70">
                  Reliability
                </span>
              </button>

              {/* Notification Drawer Toggle */}
              <button
                onClick={() => setNotificationsOpen(true)}
                className="relative p-2 rounded-xl bg-white border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[3px_3px_0px_#18181B] transition-all"
              >
                <Bell className="w-4 h-4 text-[#18181B]" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-[#EF4444] border-[1px] border-[#18181B] font-mono text-[9px] font-bold text-white flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Profile Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                  className="flex items-center gap-2 p-1.5 pl-2.5 rounded-xl bg-white border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] hover:translate-x-[-1px] hover:translate-y-[-1px] transition-all"
                >
                  <img
                    src={currentUser?.avatar_url || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100"}
                    alt="avatar"
                    className="w-7 h-7 rounded-lg border-[1px] border-[#18181B] object-cover"
                  />
                  <span className="hidden sm:inline font-heading font-bold text-xs text-[#18181B] max-w-[100px] truncate">
                    {currentUser?.full_name || "Scholar"}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#18181B]/60" />
                </button>

                {profileDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-white border-[1.5px] border-[#18181B] shadow-[5px_5px_0px_#18181B] p-3 z-50 animate-in fade-in zoom-in-95 duration-100">
                    <div className="p-2 border-b-[1px] border-[#18181B]/15 pb-3">
                      <div className="font-heading font-extrabold text-sm text-[#18181B]">
                        {currentUser?.full_name || "Scholar"}
                      </div>
                      <div className="font-body text-xs text-[#18181B]/60 truncate">
                        {currentUser?.email || ""}
                      </div>
                      <div className="flex items-center gap-1.5 mt-2">
                        {currentUser?.is_email_verified ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#A3E635]/30 border-[1px] border-[#18181B] text-[10px] font-heading font-bold text-[#18181B]">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Email Verified
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 border-[1px] border-[#18181B] text-[10px] font-heading font-bold text-amber-900">
                            <AlertCircle className="w-3 h-3 text-amber-600" /> Unverified
                          </span>
                        )}
                        {currentUser?.is_id_verified && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#8B5CF6]/20 border-[1px] border-[#18181B] text-[10px] font-heading font-bold text-[#18181B]">
                            🎓 ID Verified
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="py-2">
                      <button
                        onClick={() => {
                          setProfileDropdownOpen(false);
                          setProfileModalOpen(true);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-[#A3E635]/20 font-heading font-bold text-xs text-[#18181B] transition-all"
                      >
                        <User className="w-4 h-4 text-[#8B5CF6]" />
                        Edit Profile & Skills ✏️
                      </button>
                      <Link
                        href="/dashboard"
                        onClick={() => setProfileDropdownOpen(false)}
                        className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-[#FAF9F6] font-heading font-semibold text-xs text-[#18181B] transition-all"
                      >
                        <User className="w-4 h-4 text-[#8B5CF6]" />
                        My Profile & Verification
                      </Link>
                      <button
                        onClick={() => {
                          setProfileDropdownOpen(false);
                          setReliabilityOpen(true);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-[#FAF9F6] font-heading font-semibold text-xs text-[#18181B] transition-all"
                      >
                        <ShieldCheck className="w-4 h-4 text-[#A3E635]" />
                        Reliability Audit
                      </button>
                    </div>

                    <div className="pt-2 border-t-[1px] border-[#18181B]/15">
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-red-600 hover:bg-red-50 font-heading font-bold text-xs transition-all"
                      >
                        <LogOut className="w-4 h-4 text-red-600" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 6 Clean Navigation Tabs */}
          <nav className="flex items-center overflow-x-auto py-2.5 gap-2 scrollbar-none">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl font-heading font-bold text-xs tracking-tight whitespace-nowrap transition-all border-[1.5px] ${
                    isActive
                      ? "bg-[#18181B] text-white border-[#18181B] shadow-[2px_2px_0px_#A3E635]"
                      : "bg-white text-[#18181B] border-[#18181B]/30 hover:border-[#18181B] hover:shadow-[2px_2px_0px_#18181B]"
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? "text-[#A3E635]" : "text-[#18181B]/70"}`} />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Slide-out & Inline Modals */}
      <ReliabilityModal isOpen={reliabilityOpen} onClose={() => setReliabilityOpen(false)} />
      <NotificationDrawer isOpen={notificationsOpen} onClose={() => setNotificationsOpen(false)} />
      <ProfileModal isOpen={profileModalOpen} onClose={() => setProfileModalOpen(false)} onSaved={(u) => setCurrentUser(u)} />
    </>
  );
}
