"use client";

import React, { useEffect, useState } from "react";
import { Bell, X, Check, Settings, Sparkles, MessageSquare, Flame, ShieldAlert, CheckCheck } from "lucide-react";
import { fetchApi } from "@/lib/api";
import { useToast } from "@/components/ToastContext";

interface NotificationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function NotificationDrawer({ isOpen, onClose }: NotificationDrawerProps) {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<"alerts" | "preferences">("alerts");
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [preferences, setPreferences] = useState<Record<string, boolean>>({
    session_reminders: true,
    direct_messages: true,
    circle_replies: true,
    spark_transfers: true,
    streak_milestones: true,
    weekly_challenges: true,
    moderation_alerts: true,
    peer_match_suggestions: true,
    group_session_alerts: true,
    badge_unlocks: true,
    campus_leaderboard_updates: false,
    marketing_tips: false,
  });

  const preferenceLabels: Record<string, { label: string; desc: string }> = {
    session_reminders: { label: "1-on-1 Session Reminders", desc: "15-min and 5-min countdown pings before peer exchanges" },
    direct_messages: { label: "Peer Safe Chat Messages", desc: "Instant notifications for inbound peer messages" },
    circle_replies: { label: "Community Circle Replies", desc: "When someone replies to your question or resource post" },
    spark_transfers: { label: "⚡ Sparks Balance Transfers", desc: "Credits earned for teaching or deducted for booking" },
    streak_milestones: { label: "Daily & Weekly Streaks", desc: "Streak shields and milestone celebrations" },
    weekly_challenges: { label: "New Weekly Circle Challenges", desc: "Sunday releases and deadline countdowns" },
    moderation_alerts: { label: "Safety & Moderation Alerts", desc: "Content guardrail flags and trust audit notices" },
    peer_match_suggestions: { label: "AI Direct-Swap Match Alerts", desc: "When a peer wanting your skills joins your circles" },
    group_session_alerts: { label: "Community Circle Live Workshops", desc: "Upcoming mentor-hosted cohort sessions" },
    badge_unlocks: { label: "Skill Badge & Credential Unlocks", desc: "Official verification certificates and milestone badges" },
    campus_leaderboard_updates: { label: "Campus Leaderboard Rank Swaps", desc: "Weekly and monthly podium position updates" },
    marketing_tips: { label: "Study Hacks & Platform Updates", desc: "Occasional digest on improving learning efficiency" },
  };

  useEffect(() => {
    if (isOpen) {
      loadData();
    }
  }, [isOpen]);

  const loadData = () => {
    fetchApi("/api/notifications")
      .then((res) => {
        setNotifications(res.notifications || []);
        setUnreadCount(res.unread_count || 0);
      })
      .catch(() => { });

    fetchApi("/api/notifications/preferences")
      .then((res) => {
        if (res) setPreferences(res);
      })
      .catch(() => { });
  };

  const markAllAsRead = async () => {
    try {
      await fetchApi("/api/notifications/mark-read", { method: "POST" });
      setUnreadCount(0);
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      toast.success("All notifications marked as read");
    } catch {
      toast.error("Failed to mark notifications");
    }
  };

  const markSingleAsRead = async (id: number, link?: string) => {
    try {
      await fetchApi(`/api/notifications/${id}/read`, { method: "POST" });
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
      );
      setUnreadCount((c) => Math.max(0, c - 1));
      if (link) {
        onClose();
        window.location.href = link;
      }
    } catch { }
  };

  const togglePref = async (key: string) => {
    const updated = { ...preferences, [key]: !preferences[key] };
    setPreferences(updated);
    try {
      await fetchApi("/api/notifications/preferences", {
        method: "POST",
        body: JSON.stringify(updated),
      });
      toast.info(`Updated preference: ${preferenceLabels[key]?.label}`);
    } catch {
      toast.error("Failed to save preference");
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#18181B]/50 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-white border-l-[2px] border-[#18181B] shadow-[-6px_0px_0px_#18181B] w-full max-w-md h-full flex flex-col animate-in slide-in-from-right duration-200">
        {/* Header */}
        <div className="p-5 border-b-[1.5px] border-[#18181B] flex items-center justify-between bg-[#FAF9F6]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#A3E635] border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B]">
              <Bell className="w-5 h-5 text-[#18181B]" />
            </div>
            <div>
              <h2 className="font-heading font-extrabold text-lg text-[#18181B]">Notification Center</h2>
              <p className="font-body text-xs text-[#18181B]/70">
                {unreadCount > 0 ? `${unreadCount} unread alert${unreadCount > 1 ? "s" : ""}` : "All caught up"}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg border-[1.5px] border-[#18181B] bg-white shadow-[2px_2px_0px_#18181B] hover:translate-x-[-1px] hover:translate-y-[-1px] transition-all"
          >
            <X className="w-4 h-4 text-[#18181B]" />
          </button>
        </div>

        {/* Tab Controls */}
        <div className="flex border-b-[1.5px] border-[#18181B] bg-white px-5 pt-3 gap-2">
          <button
            onClick={() => setActiveTab("alerts")}
            className={`pb-2.5 px-3 font-heading font-bold text-xs border-b-[3px] transition-all flex items-center gap-1.5 ${activeTab === "alerts"
                ? "border-[#18181B] text-[#18181B]"
                : "border-transparent text-[#18181B]/50 hover:text-[#18181B]"
              }`}
          >
            <Bell className="w-3.5 h-3.5" />
            Recent Alerts
            {unreadCount > 0 && (
              <span className="ml-1 px-1.5 py-0.2 rounded-full bg-[#A3E635] border-[1px] border-[#18181B] font-mono text-[10px]">
                {unreadCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab("preferences")}
            className={`pb-2.5 px-3 font-heading font-bold text-xs border-b-[3px] transition-all flex items-center gap-1.5 ${activeTab === "preferences"
                ? "border-[#18181B] text-[#18181B]"
                : "border-transparent text-[#18181B]/50 hover:text-[#18181B]"
              }`}
          >
            <Settings className="w-3.5 h-3.5" />
            Preferences (12)
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-5">
          {activeTab === "alerts" ? (
            <div className="space-y-3">
              {unreadCount > 0 && (
                <div className="flex justify-end mb-2">
                  <button
                    onClick={markAllAsRead}
                    className="text-xs font-heading font-bold text-[#8B5CF6] hover:underline flex items-center gap-1"
                  >
                    <CheckCheck className="w-3.5 h-3.5" /> Mark All as Read
                  </button>
                </div>
              )}

              {notifications.length === 0 ? (
                <div className="text-center py-12 text-[#18181B]/60 font-body text-xs">
                  No notifications yet. You're completely up to date!
                </div>
              ) : (
                notifications.map((n) => {
                  return (
                    <div
                      key={n.id}
                      onClick={() => markSingleAsRead(n.id, n.link)}
                      className={`p-3.5 rounded-xl border-[1.5px] border-[#18181B] transition-all cursor-pointer ${!n.is_read
                          ? "bg-[#FAF9F6] shadow-[3px_3px_0px_#18181B] hover:translate-x-[-1px] hover:translate-y-[-1px]"
                          : "bg-white shadow-[2px_2px_0px_#18181B]/50 opacity-80 hover:opacity-100"
                        }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="font-heading font-bold text-xs text-[#18181B] flex items-center gap-1.5">
                          {!n.is_read && <span className="w-2 h-2 rounded-full bg-[#A3E635] border-[1px] border-[#18181B]" />}
                          {n.title}
                        </div>
                        <span className="text-[10px] font-mono text-[#18181B]/50 shrink-0">{n.created_at}</span>
                      </div>
                      <p className="font-body text-xs text-[#18181B]/80 mt-1 leading-relaxed">{n.message}</p>
                      {n.link && (
                        <div className="mt-2 text-[10px] font-heading font-bold text-[#8B5CF6] flex items-center gap-1">
                          View details →
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          ) : (
            <div className="space-y-3">
              <p className="font-body text-xs text-[#18181B]/70 mb-4">
                Customize which automated campus and mentorship events trigger alerts to your device:
              </p>

              {Object.entries(preferences).map(([key, val]) => {
                const info = preferenceLabels[key] || { label: key, desc: "" };
                return (
                  <div
                    key={key}
                    onClick={() => togglePref(key)}
                    className="p-3 rounded-xl bg-white border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] flex items-center justify-between gap-3 cursor-pointer hover:bg-[#FAF9F6] transition-all"
                  >
                    <div className="min-w-0 pr-2">
                      <div className="font-heading font-bold text-xs text-[#18181B]">{info.label}</div>
                      <div className="font-body text-[11px] text-[#18181B]/60 leading-snug mt-0.5">{info.desc}</div>
                    </div>
                    <div
                      className={`w-11 h-6 rounded-full border-[1.5px] border-[#18181B] p-0.5 flex items-center transition-colors shrink-0 ${val ? "bg-[#A3E635] justify-end" : "bg-[#FAF9F6] justify-start"
                        }`}
                    >
                      <div className="w-4 h-4 rounded-full bg-[#18181B] shadow-[1px_1px_0px_#18181B]" />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
