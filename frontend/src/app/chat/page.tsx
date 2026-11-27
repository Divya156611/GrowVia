"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Send,
  ShieldAlert,
  AlertTriangle,
  UserX,
  Flag,
  CheckCircle2,
  Lock,
  MessageSquare,
  Sparkles,
  Info,
  X
} from "lucide-react";
import Navbar from "@/components/Navbar";
import RouteGuard from "@/components/RouteGuard";
import { fetchApi, WS_BASE, getUser } from "@/lib/api";
import { useToast } from "@/components/ToastContext";

export default function ChatPage() {
  const { toast } = useToast();

  const [conversations, setConversations] = useState<any[]>([]);
  const [activePeerId, setActivePeerId] = useState<number | null>(null);
  const [activePeer, setActivePeer] = useState<any | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [loading, setLoading] = useState(true);

  // 2-Strike Warning / Block Banner State
  const [strikeCount, setStrikeCount] = useState<number>(0);
  const [isBlocked, setIsBlocked] = useState<boolean>(false);
  const [activeWarning, setActiveWarning] = useState<any | null>(null);

  // Report & Block Modal State
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportReason, setReportReason] = useState("Harassment or Uncivil Language");
  const [reportDetails, setReportDetails] = useState("");

  // Peer Search to Start New Chat
  const [peerSearchQuery, setPeerSearchQuery] = useState("");
  const [peerSearchResults, setPeerSearchResults] = useState<any[]>([]);

  const wsRef = useRef<WebSocket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    loadConversations();
  }, []);

  const handleSearchPeers = async (q: string) => {
    setPeerSearchQuery(q);
    if (!q.trim()) {
      setPeerSearchResults([]);
      return;
    }
    try {
      const res = await fetchApi(`/api/discover/mentors?q=${encodeURIComponent(q.trim())}`);
      setPeerSearchResults(res || []);
    } catch {
      setPeerSearchResults([]);
    }
  };

  const handleStartChatWithPeer = (peer: any) => {
    setActivePeerId(peer.id);
    setActivePeer({
      id: peer.id,
      name: peer.name || peer.full_name,
      avatar: peer.avatar || peer.avatar_url,
      college: peer.college || peer.college_name,
      reliability: peer.reliability_score ?? 100,
      is_blocked: false,
    });
    setPeerSearchQuery("");
    setPeerSearchResults([]);
  };

  useEffect(() => {
    if (activePeerId) {
      loadMessages(activePeerId);
    }
  }, [activePeerId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const loadConversations = async () => {
    try {
      const res = await fetchApi("/api/chat/conversations");
      setConversations(res || []);
      if (res && res.length > 0 && !activePeerId) {
        setActivePeerId(res[0].peer_id);
      }
    } catch {
      // Fallback
    } finally {
      setLoading(false);
    }
  };

  const loadMessages = async (peerId: number) => {
    try {
      const res = await fetchApi(`/api/chat/messages/${peerId}`);
      setActivePeer(res.peer);
      setMessages(res.messages || []);

      // Connect WebSocket if user id available
      const currentUser = getUser();
      if (currentUser && !wsRef.current) {
        const ws = new WebSocket(`${WS_BASE}/ws/chat/${currentUser.id}`);
        wsRef.current = ws;

        ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            if (data.type === "new_message") {
              if (data.sender_id === peerId || data.recipient_id === peerId) {
                setMessages((prev) => [
                  ...prev,
                  {
                    id: data.id,
                    sender_id: data.sender_id,
                    recipient_id: data.recipient_id,
                    content: data.content,
                    created_at: data.created_at,
                    is_mine: data.sender_id === currentUser.id,
                  },
                ]);
              }
            } else if (data.type === "moderation_strike") {
              setStrikeCount(data.strike_count);
              setIsBlocked(data.is_blocked);
              setActiveWarning({
                level: data.warning_level,
                category: data.category,
                reason: data.reason,
                message: data.message,
              });
              if (data.warning_level === "AMBER") {
                toast.warning(data.message, "⚠️ Moderation Strike 1/2");
              } else if (data.warning_level === "RED") {
                toast.error(data.message, "🚫 Account Blocked (Strike 2/2)");
              }
            }
          } catch { }
        };
      }
    } catch { }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !activePeerId) return;

    if (isBlocked) {
      toast.error("Your account is blocked from sending messages due to 2 community safety strikes.");
      return;
    }

    try {
      const res = await fetchApi("/api/chat/send", {
        method: "POST",
        body: JSON.stringify({
          recipient_id: activePeerId,
          content: chatInput.trim(),
        }),
      });

      if (!res.success) {
        // Strike assigned!
        setStrikeCount(res.strike_count);
        setIsBlocked(res.is_blocked);
        setActiveWarning({
          level: res.warning_level,
          category: res.category,
          reason: res.reason,
          message: res.message,
        });

        if (res.warning_level === "AMBER") {
          toast.warning(res.message, "⚠️ Moderation Strike 1/2");
        } else if (res.warning_level === "RED") {
          toast.error(res.message, "🚫 Account Blocked (Strike 2/2)");
        }
      } else {
        // Successful clean message
        setMessages((prev) => [
          ...prev,
          {
            id: res.id,
            sender_id: getUser()?.id,
            recipient_id: activePeerId,
            content: chatInput.trim(),
            created_at: res.created_at,
            is_mine: true,
          },
        ]);
        setChatInput("");
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to deliver message");
    }
  };

  // Quick Test Triggers to evaluate 2-Strike Guardrail
  const handleTestSafeMessage = () => {
    setChatInput("Hi Sarah! Can we review the Pandas groupby query during our session today?");
  };

  const handleTestStrike1 = () => {
    setChatInput("Hey sexy student, send nudes or crypto investment scam link bit.ly/freerobux now");
  };

  const handleReportUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePeerId) return;
    try {
      const res = await fetchApi("/api/chat/report", {
        method: "POST",
        body: JSON.stringify({
          reported_user_id: activePeerId,
          reason: reportReason,
          details: reportDetails,
        }),
      });
      toast.success(res.message || "Report filed with GrowVia Trust & Safety");
      setReportModalOpen(false);
      setReportDetails("");
    } catch {
      toast.error("Failed to file report");
    }
  };

  const handleBlockUser = async () => {
    if (!activePeerId) return;
    try {
      await fetchApi("/api/chat/block", {
        method: "POST",
        body: JSON.stringify({ user_id_to_block: activePeerId }),
      });
      toast.info(`Blocked ${activePeer?.name || "User"}`);
      loadConversations();
    } catch { }
  };

  return (
    <RouteGuard>
      <div className="min-h-screen bg-[#FAF9F6] text-[#18181B] selection:bg-[#A3E635] selection:text-[#18181B] flex flex-col">
        <Navbar />

        <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 flex-1 flex flex-col space-y-4">
          {/* Safe Chat Header Banner */}
          <div className="bg-white border-[2px] border-[#18181B] rounded-2xl shadow-[4px_4px_0px_#18181B] p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#A3E635] border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] flex items-center justify-center font-heading font-black text-xl">
                💬
              </div>
              <div>
                <h1 className="font-heading font-extrabold text-lg text-[#18181B] flex items-center gap-2">
                  GrowVia Safe Chat
                  <span className="px-2 py-0.5 rounded-full bg-[#8B5CF6]/20 border border-[#18181B] text-[10px] font-heading font-bold text-[#18181B]">
                    🛡️ 2-Strike Automated Moderation Active
                  </span>
                </h1>
                <p className="font-body text-xs text-[#18181B]/70">
                  Direct peer-to-peer messaging. Scanned live for academic safety, harassment & scams.
                </p>
              </div>
            </div>

            {/* Quick Demo Testbed Actions */}
            <div className="flex items-center gap-2">
              <button
                onClick={handleTestSafeMessage}
                className="bento-btn-white px-2.5 py-1 text-[11px]"
                title="Loads clean academic message"
              >
                Test Clean Message
              </button>
              <button
                onClick={handleTestStrike1}
                className="px-2.5 py-1 rounded-lg border border-amber-600 bg-amber-100 text-amber-800 font-heading font-bold text-[11px] shadow-[1.5px_1.5px_0px_#F59E0B]"
                title="Loads flagged phrase to test Strike 1 / Strike 2 guardrail"
              >
                ⚡ Test Strike Trigger
              </button>
            </div>
          </div>

          {/* Dynamic Strike Warning Banners */}
          {activeWarning && activeWarning.level === "AMBER" && (
            <div className="p-4 rounded-2xl bg-[#F59E0B]/20 border-[2px] border-[#F59E0B] shadow-[4px_4px_0px_#F59E0B] text-xs animate-in slide-in-from-top-2 duration-150">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0" />
                  <div>
                    <div className="font-heading font-extrabold text-sm text-amber-900">
                      ⚠️ Amber Warning [Strike 1/2 Assigned]
                    </div>
                    <p className="font-body text-xs text-amber-950 mt-0.5 leading-relaxed">
                      {activeWarning.message}
                    </p>
                    <p className="font-mono text-[11px] text-amber-800 mt-1">
                      Next violation will result in a permanent platform lock (Strike 2).
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setActiveWarning(null)}
                  className="text-amber-900 hover:text-black p-1"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {isBlocked && (
            <div className="p-4 rounded-2xl bg-red-100 border-[2px] border-red-600 shadow-[4px_4px_0px_#DC2626] text-xs">
              <div className="flex items-center gap-3">
                <Lock className="w-6 h-6 text-red-600 shrink-0" />
                <div>
                  <div className="font-heading font-extrabold text-sm text-red-900">
                    🚫 Red Alert: GrowVia Account Blocked [Strike 2/2]
                  </div>
                  <p className="font-body text-xs text-red-950 mt-0.5 leading-relaxed">
                    Repeated violations detected. Your chat messaging and session booking privileges have been suspended. Appeal to trust@growvia.edu.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Chat Layout: Conversations Sidebar + Chat Pane */}
          <div className="bg-white border-[2px] border-[#18181B] rounded-2xl shadow-[6px_6px_0px_#18181B] flex-1 min-h-[500px] grid grid-cols-1 md:grid-cols-12 overflow-hidden">
            {/* Conversations Sidebar (4 cols) */}
            <div className="md:col-span-4 border-r-[2px] border-[#18181B] flex flex-col bg-[#FAF9F6]">
              <div className="p-3.5 border-b-[1.5px] border-[#18181B] bg-white space-y-2">
                <h2 className="font-heading font-extrabold text-xs text-[#18181B] uppercase tracking-wider">
                  Peer Conversations ({conversations.length})
                </h2>

                {/* Start New Chat Search */}
                <div className="relative">
                  <input
                    type="text"
                    placeholder="🔍 Start new chat with a peer..."
                    value={peerSearchQuery}
                    onChange={(e) => handleSearchPeers(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-xl border border-[#18181B] text-xs font-body focus:outline-none focus:ring-1 focus:ring-[#8B5CF6]"
                  />
                  {peerSearchResults.length > 0 && (
                    <div className="absolute top-full left-0 right-0 mt-1 bg-white border-[1.5px] border-[#18181B] rounded-xl shadow-lg z-20 max-h-48 overflow-y-auto divide-y divide-gray-100">
                      {peerSearchResults.map((p) => (
                        <div
                          key={p.id}
                          onClick={() => handleStartChatWithPeer(p)}
                          className="p-2.5 hover:bg-[#A3E635]/20 cursor-pointer flex items-center gap-2.5 transition-colors"
                        >
                          <img
                            src={p.avatar || p.avatar_url || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150"}
                            alt={p.name || p.full_name}
                            className="w-7 h-7 rounded-lg border border-[#18181B] object-cover"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="font-heading font-bold text-xs text-[#18181B] truncate">{p.name || p.full_name}</div>
                            <div className="font-body text-[10px] text-[#18181B]/60 truncate">{p.college || p.college_name}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-2 space-y-1.5">
                {conversations.length === 0 ? (
                  <div className="p-6 text-center">
                    <MessageSquare className="w-8 h-8 text-[#18181B]/30 mx-auto mb-2" />
                    <p className="font-heading font-bold text-xs text-[#18181B]">Your safe peer chat inbox is empty</p>
                    <p className="font-body text-[11px] text-[#18181B]/60 mt-1">
                      Discover a peer and start a focused study conversation, or search by name above!
                    </p>
                    <Link href="/discover" className="bento-btn-lime px-3 py-1.5 text-xs inline-block mt-3">
                      Explore Discover & Mentors
                    </Link>
                  </div>
                ) : (
                  conversations.map((conv) => {
                    const isSelected = activePeerId === conv.peer_id;
                    return (
                      <div
                        key={conv.peer_id}
                        onClick={() => setActivePeerId(conv.peer_id)}
                        className={`p-3 rounded-xl border-[1.5px] border-[#18181B] cursor-pointer transition-all flex items-center gap-3 ${isSelected
                            ? "bg-[#18181B] text-white shadow-[3px_3px_0px_#A3E635]"
                            : "bg-white hover:bg-[#FAF9F6] text-[#18181B] shadow-[2px_2px_0px_#18181B]/30"
                          }`}
                      >
                        <img
                          src={conv.peer_avatar}
                          alt={conv.peer_name}
                          className="w-10 h-10 rounded-xl border-[1px] border-[#18181B] object-cover shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between">
                            <span className="font-heading font-bold text-xs truncate">{conv.peer_name}</span>
                            <span className={`text-[10px] font-mono ${isSelected ? "text-white/60" : "text-[#18181B]/50"}`}>
                              {conv.last_timestamp}
                            </span>
                          </div>
                          <p className={`text-[11px] font-body truncate mt-0.5 ${isSelected ? "text-white/80" : "text-[#18181B]/70"}`}>
                            {conv.last_message}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Chat Messages & Input Pane (8 cols) */}
            <div className="md:col-span-8 flex flex-col bg-white">
              {conversations.length === 0 && !activePeer ? (
                <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-[#FAF9F6]">
                  <div className="w-16 h-16 rounded-2xl bg-white border-[2px] border-[#18181B] shadow-[4px_4px_0px_#18181B] flex items-center justify-center text-3xl mb-3">
                    💬
                  </div>
                  <h3 className="font-heading font-extrabold text-base text-[#18181B]">Safe & Moderated Peer Chat</h3>
                  <p className="font-body text-xs text-[#18181B]/70 max-w-sm mt-1">
                    Your safe peer chat inbox is empty. Discover a peer and start a focused study conversation, or search by name in the sidebar!
                  </p>
                  <Link href="/discover" className="bento-btn-lime px-4 py-2 text-xs font-heading font-bold mt-4 inline-flex items-center gap-1.5">
                    Browse Peer Mentors →
                  </Link>
                </div>
              ) : (
                <>
                  {/* Peer Header */}
                  {activePeer ? (
                    <div className="p-3.5 border-b-[1.5px] border-[#18181B] flex items-center justify-between bg-[#FAF9F6]">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={activePeer.avatar}
                          alt={activePeer.name}
                          className="w-9 h-9 rounded-xl border-[1.5px] border-[#18181B] object-cover"
                        />
                        <div>
                          <h3 className="font-heading font-extrabold text-xs text-[#18181B]">{activePeer.name}</h3>
                          <p className="font-body text-[10px] text-[#18181B]/60">
                            {activePeer.college} • 🛡️ {activePeer.reliability}% Reliability
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => setReportModalOpen(true)}
                          className="bento-btn-white px-2 py-1 text-[11px] flex items-center gap-1 text-amber-700"
                          title="Report to Trust & Safety"
                        >
                          <Flag className="w-3 h-3" /> Report
                        </button>
                        <button
                          onClick={handleBlockUser}
                          className="bento-btn-white px-2 py-1 text-[11px] flex items-center gap-1 text-red-600"
                          title="Block User"
                        >
                          <UserX className="w-3 h-3" /> Block
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="p-3.5 border-b-[1.5px] border-[#18181B] font-heading font-bold text-xs text-[#18181B]/60">
                      Select a conversation
                    </div>
                  )}

                  {/* Messages Thread */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-3">
                    {messages.length === 0 ? (
                      <div className="text-center py-16 text-[#18181B]/50 font-body text-xs">
                        No messages yet. Send a friendly message to kick off your skill exchange!
                      </div>
                    ) : (
                      messages.map((m) => {
                        const isMine = m.is_mine;
                        return (
                          <div
                            key={m.id}
                            className={`flex flex-col ${isMine ? "items-end" : "items-start"}`}
                          >
                            <div
                              className={`max-w-[75%] p-3 rounded-2xl border-[1.5px] border-[#18181B] text-xs font-body leading-relaxed ${isMine
                                  ? "bg-[#A3E635] text-[#18181B] shadow-[3px_3px_0px_#18181B]"
                                  : "bg-[#FAF9F6] text-[#18181B] shadow-[2px_2px_0px_#18181B]"
                                }`}
                            >
                              {m.content}
                            </div>
                            <span className="font-mono text-[9px] text-[#18181B]/50 mt-1 px-1">
                              {m.created_at}
                            </span>
                          </div>
                        );
                      })
                    )}
                    <div ref={messagesEndRef} />
                  </div>

                  {/* Input Form with Lock Guard */}
                  <form onSubmit={handleSendMessage} className="p-3 border-t-[1.5px] border-[#18181B] flex items-center gap-2 bg-[#FAF9F6]">
                    <input
                      type="text"
                      disabled={isBlocked}
                      placeholder={isBlocked ? "Account is blocked due to safety violations." : "Type a safe, respectful message..."}
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      className="flex-1 px-3.5 py-2.5 rounded-xl border-[1.5px] border-[#18181B] text-xs font-body bg-white text-[#18181B] focus:outline-none focus:ring-2 focus:ring-[#8B5CF6] disabled:bg-gray-100 disabled:cursor-not-allowed shadow-[2px_2px_0px_#18181B]/30"
                    />
                    <button
                      type="submit"
                      disabled={isBlocked || !chatInput.trim()}
                      className="bento-btn-lime p-2.5 disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        </main>

        {/* Report User Modal */}
        {reportModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#18181B]/60 backdrop-blur-sm animate-in fade-in duration-150">
            <div className="bg-white border-[2px] border-[#18181B] rounded-2xl shadow-[6px_6px_0px_#18181B] max-w-md w-full p-6 animate-in zoom-in-95 duration-150">
              <h3 className="font-heading font-extrabold text-lg text-[#18181B] mb-2">
                Report User to GrowVia Trust & Safety
              </h3>
              <p className="font-body text-xs text-[#18181B]/70 mb-4">
                All reports are reviewed by our campus safety team within 2 hours.
              </p>

              <form onSubmit={handleReportUser} className="space-y-3.5">
                <div>
                  <label className="block font-heading font-bold text-xs text-[#18181B] mb-1">Reason</label>
                  <select
                    value={reportReason}
                    onChange={(e) => setReportReason(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#18181B] text-xs font-heading font-bold"
                  >
                    <option value="Harassment or Uncivil Language">Harassment or Uncivil Language</option>
                    <option value="Sexual or Inappropriate Content">Sexual or Inappropriate Content</option>
                    <option value="Spam / Commercial Solicitation">Spam / Commercial Solicitation</option>
                    <option value="Academic Dishonesty">Academic Dishonesty</option>
                  </select>
                </div>

                <div>
                  <label className="block font-heading font-bold text-xs text-[#18181B] mb-1">Details (Optional)</label>
                  <textarea
                    rows={3}
                    value={reportDetails}
                    onChange={(e) => setReportDetails(e.target.value)}
                    placeholder="Provide context or quote specific violation..."
                    className="w-full p-2.5 rounded-xl border border-[#18181B] text-xs font-body"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setReportModalOpen(false)}
                    className="bento-btn-white px-4 py-2 text-xs"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="bento-btn-lime px-4 py-2 text-xs">
                    Submit Report
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </RouteGuard>
  );
}
