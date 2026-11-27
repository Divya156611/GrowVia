"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Search,
  Filter,
  Zap,
  MessageSquare,
  User,
  X,
  Plus,
  ThumbsUp,
  MessageCircle,
  Calendar,
  CheckCircle2,
  Users,
  Compass,
  Sparkles,
  BookOpen,
  ArrowRight,
  ChevronRight,
  Copy
} from "lucide-react";
import Navbar from "@/components/Navbar";
import RouteGuard from "@/components/RouteGuard";
import { fetchApi } from "@/lib/api";
import { useToast } from "@/components/ToastContext";

function DiscoverContent() {
  const searchParams = useSearchParams();
  const { toast } = useToast();

  const [subView, setSubView] = useState<"mentors" | "communities">("mentors");

  // Mentors Sub-View State
  const [mentors, setMentors] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [directSwapOnly, setDirectSwapOnly] = useState(false);
  const [activeProfileModal, setActiveProfileModal] = useState<any | null>(null);

  // Booking Modal State
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [bookingMentor, setBookingMentor] = useState<any | null>(null);
  const [bookingSkill, setBookingSkill] = useState("");
  const [bookingTiming, setBookingTiming] = useState("Today, 7:00 PM");
  const [bookingDuration, setBookingDuration] = useState(20);
  const [bookingSubmitting, setBookingSubmitting] = useState(false);

  // Communities Sub-View State
  const [communities, setCommunities] = useState<any[]>([]);
  const [selectedCommunity, setSelectedCommunity] = useState<any | null>(null);
  const [communityDetail, setCommunityDetail] = useState<any | null>(null);
  const [postFilter, setPostFilter] = useState<string>("All");
  const [newPostModalOpen, setNewPostModalOpen] = useState(false);
  const [newPostTitle, setNewPostTitle] = useState("");
  const [newPostContent, setNewPostContent] = useState("");
  const [newPostType, setNewPostType] = useState("Discussion");
  const [commentInput, setCommentInput] = useState<Record<number, string>>({});
  const [createCommunityModalOpen, setCreateCommunityModalOpen] = useState(false);
  const [newCommName, setNewCommName] = useState("");
  const [newCommDesc, setNewCommDesc] = useState("");
  const [newCommCat, setNewCommCat] = useState("Web & DSA");

  const categories = ["All", "Data & AI", "Web & DSA", "UI/UX & Photo", "Speaking & Marketing"];

  useEffect(() => {
    const tab = searchParams.get("tab");
    if (tab === "communities") {
      setSubView("communities");
    }
  }, [searchParams]);

  useEffect(() => {
    loadMentors();
    loadCommunities();
  }, [searchQuery, selectedCategory, directSwapOnly]);

  const handleCopyInviteLink = () => {
    const url = typeof window !== "undefined" ? `${window.location.origin}/signup` : "https://growvia.edu/signup";
    navigator.clipboard.writeText(url);
    toast.success("Invite link copied to clipboard! Share with classmates to start swapping skills.");
  };

  const loadMentors = async () => {
    try {
      const q = new URLSearchParams();
      if (searchQuery) q.set("search", searchQuery);
      if (selectedCategory && selectedCategory !== "All") q.set("category", selectedCategory);
      if (directSwapOnly) q.set("direct_swap_only", "true");

      const res = await fetchApi(`/api/mentors?${q.toString()}`);
      setMentors(res || []);
    } catch {
      // Fallback
      setMentors([]);
    }
  };

  const loadCommunities = async () => {
    try {
      const res = await fetchApi("/api/communities");
      setCommunities(res || []);
      if (res && res.length > 0 && !selectedCommunity) {
        selectCommunity(res[0].slug);
      }
    } catch {}
  };

  const selectCommunity = async (slug: string) => {
    try {
      const res = await fetchApi(`/api/communities/${slug}`);
      setCommunityDetail(res);
      setSelectedCommunity(slug);
    } catch {}
  };

  const handleOpenBookingModal = (mentor: any) => {
    setBookingMentor(mentor);
    const primarySkill = mentor.teaches?.[0] || mentor.skills_to_teach?.[0] || "General Mentorship";
    setBookingSkill(primarySkill);
    setBookingModalOpen(true);
  };

  const handleConfirmBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingMentor) return;
    setBookingSubmitting(true);
    try {
      const res = await fetchApi("/api/sessions/request", {
        method: "POST",
        body: JSON.stringify({
          mentor_id: bookingMentor.id,
          skill_name: bookingSkill,
          title: `${bookingSkill} 1-on-1 Micro-Mentorship & Code Pair`,
          proposed_datetime: bookingTiming,
          duration_minutes: Number(bookingDuration),
          sparks_offered: 1,
        }),
      });
      setBookingModalOpen(false);
      toast.spark(`1-on-1 session requested with ${bookingMentor.name}! 1 Spark reserved.`);
    } catch (err: any) {
      toast.error(err.message || "Failed to book session");
    } finally {
      setBookingSubmitting(false);
    }
  };

  const handleBookSession = async (mentor: any) => {
    handleOpenBookingModal(mentor);
  };

  const openMentorProfile = async (mentorId: number) => {
    try {
      const res = await fetchApi(`/api/mentors/${mentorId}`);
      setActiveProfileModal(res);
    } catch {
      toast.error("Could not load mentor profile");
    }
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!communityDetail) return;
    try {
      const res = await fetchApi(`/api/communities/${communityDetail.slug}/posts`, {
        method: "POST",
        body: JSON.stringify({
          title: newPostTitle,
          content: newPostContent,
          post_type: newPostType,
        }),
      });
      toast.success(res.message || "Post published! +30 XP");
      setNewPostModalOpen(false);
      setNewPostTitle("");
      setNewPostContent("");
      selectCommunity(communityDetail.slug);
    } catch (err: any) {
      toast.error(err.message || "Failed to publish post");
    }
  };

  const handleUpvote = async (postId: number) => {
    if (!communityDetail) return;
    try {
      await fetchApi(`/api/communities/${communityDetail.slug}/posts/${postId}/upvote`, { method: "POST" });
      selectCommunity(communityDetail.slug);
    } catch {}
  };

  const handleAddComment = async (postId: number) => {
    const text = commentInput[postId];
    if (!text || !text.trim() || !communityDetail) return;
    try {
      await fetchApi(`/api/communities/${communityDetail.slug}/posts/${postId}/comments`, {
        method: "POST",
        body: JSON.stringify({ content: text.trim() }),
      });
      toast.success("Comment added! +10 XP");
      setCommentInput({ ...commentInput, [postId]: "" });
      selectCommunity(communityDetail.slug);
    } catch (err: any) {
      toast.error(err.message || "Failed to add comment");
    }
  };

  const handleVotePoll = async (optionId: number) => {
    if (!communityDetail) return;
    try {
      const res = await fetchApi(`/api/communities/${communityDetail.slug}/poll/vote`, {
        method: "POST",
        body: JSON.stringify({ option_id: optionId }),
      });
      toast.success(res.message || "Vote recorded! +15 XP");
      selectCommunity(communityDetail.slug);
    } catch (err: any) {
      toast.error(err.message || "Failed to vote");
    }
  };

  const handleJoinCommunity = async () => {
    if (!communityDetail) return;
    try {
      const res = await fetchApi(`/api/communities/${communityDetail.slug}/join`, { method: "POST" });
      toast.success(res.joined ? "Joined circle! +25 XP" : "Left circle");
      selectCommunity(communityDetail.slug);
      loadCommunities();
    } catch {}
  };

  const handleCreateCommunity = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetchApi("/api/communities/create", {
        method: "POST",
        body: JSON.stringify({
          name: newCommName,
          description: newCommDesc,
          category: newCommCat,
        }),
      });
      toast.success("Community created! +100 XP awarded ⚡");
      setCreateCommunityModalOpen(false);
      setNewCommName("");
      setNewCommDesc("");
      loadCommunities();
      selectCommunity(res.slug);
    } catch (err: any) {
      toast.error(err.message || "Failed to create community");
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#18181B] selection:bg-[#A3E635] selection:text-[#18181B] pb-20">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-6">
        {/* Header & Sub-View Switcher Strip */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-[#18181B] tracking-tight">
              Peers & Communities Hub
            </h1>
            <p className="font-body text-xs sm:text-sm text-[#18181B]/70 mt-0.5">
              Connect 1-on-1 for 20-minute micro-mentorship or collaborate in 8 skill circles
            </p>
          </div>

          <div className="flex items-center p-1 rounded-xl bg-white border-[1.5px] border-[#18181B] shadow-[2.5px_2.5px_0px_#18181B]">
            <button
              onClick={() => setSubView("mentors")}
              className={`px-4 py-1.5 rounded-lg font-heading font-bold text-xs transition-all ${
                subView === "mentors"
                  ? "bg-[#A3E635] text-[#18181B] border border-[#18181B] shadow-[1.5px_1.5px_0px_#18181B]"
                  : "text-[#18181B]/70 hover:text-[#18181B]"
              }`}
            >
              1-on-1 Peer Mentors
            </button>
            <button
              onClick={() => setSubView("communities")}
              className={`px-4 py-1.5 rounded-lg font-heading font-bold text-xs transition-all ${
                subView === "communities"
                  ? "bg-[#8B5CF6] text-white border border-[#18181B] shadow-[1.5px_1.5px_0px_#18181B]"
                  : "text-[#18181B]/70 hover:text-[#18181B]"
              }`}
            >
              Skill Circles (8)
            </button>
          </div>
        </div>

        {/* =================== SUB-VIEW 1: 1-ON-1 PEER MENTORS =================== */}
        {subView === "mentors" ? (
          <div className="space-y-6">
            {/* Search, Filter & Direct Swap Controls */}
            <div className="bg-white border-[2px] border-[#18181B] rounded-2xl shadow-[4px_4px_0px_#18181B] p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
              {/* Search input */}
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#18181B]/40 absolute left-3.5 top-3" />
                <input
                  type="text"
                  placeholder="Search mentors by name, university, teaches or wants (e.g. Python, React, MIT)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-3 py-2 rounded-xl border-[1.5px] border-[#18181B] text-xs font-body text-[#18181B] focus:outline-none focus:ring-2 focus:ring-[#8B5CF6] shadow-[2px_2px_0px_#18181B]/20"
                />
              </div>

              {/* Category Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none py-1">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1.5 rounded-xl font-heading font-bold text-xs whitespace-nowrap border-[1.5px] transition-all ${
                      selectedCategory === cat
                        ? "bg-[#18181B] text-white border-[#18181B]"
                        : "bg-[#FAF9F6] text-[#18181B] border-[#18181B]/30 hover:border-[#18181B]"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Direct Swap Toggle */}
              <button
                onClick={() => setDirectSwapOnly(!directSwapOnly)}
                className={`px-3.5 py-2 rounded-xl font-heading font-bold text-xs border-[1.5px] border-[#18181B] flex items-center gap-1.5 shrink-0 transition-all ${
                  directSwapOnly
                    ? "bg-[#A3E635] text-[#18181B] shadow-[2.5px_2.5px_0px_#18181B]"
                    : "bg-white text-[#18181B] shadow-[2px_2px_0px_#18181B]/50 hover:bg-[#FAF9F6]"
                }`}
              >
                🔄 Direct Swap Only
              </button>
            </div>

            {/* Mentor Cards Grid */}
            {mentors.length === 0 ? (
              <div className="bento-card p-10 text-center bg-white border-[2px] border-[#18181B] shadow-[6px_6px_0px_#18181B] space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-[#A3E635] border-[2px] border-[#18181B] shadow-[3px_3px_0px_#18181B] flex items-center justify-center text-3xl mx-auto">
                  ⚡
                </div>
                <div>
                  <h3 className="font-heading font-extrabold text-xl text-[#18181B]">
                    You&apos;re one of the first scholars! Invite friends to unlock peer matching.
                  </h3>
                  <p className="font-body text-xs sm:text-sm text-[#18181B]/70 mt-1 max-w-md mx-auto">
                    GrowVia connects student peers for 20-minute live skill swaps and pair programming. Invite your classmates to start practicing together!
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <button
                    onClick={handleCopyInviteLink}
                    className="bento-btn-lime px-5 py-2.5 text-xs font-bold flex items-center gap-2"
                  >
                    <Copy className="w-4 h-4" /> Copy Invite Link to /signup
                  </button>
                  <Link
                    href="/plan"
                    className="bento-btn-white px-4 py-2.5 text-xs font-bold flex items-center gap-2"
                  >
                    <Compass className="w-4 h-4 text-[#8B5CF6]" /> Build AI Learning Plan
                  </Link>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {mentors.map((mentor) => (
                  <div key={mentor.id} className="bento-card p-5 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={mentor.avatar}
                            alt={mentor.name}
                            className="w-12 h-12 rounded-xl border-[1.5px] border-[#18181B] object-cover shadow-[2px_2px_0px_#18181B]"
                          />
                          <div>
                            <h3 className="font-heading font-extrabold text-sm text-[#18181B]">{mentor.name}</h3>
                            <p className="font-body text-xs text-[#18181B]/60 truncate max-w-[140px]">{mentor.college}</p>
                            <div className="text-[10px] font-mono text-[#8B5CF6] font-semibold">{mentor.major}</div>
                          </div>
                        </div>

                        {mentor.is_direct_swap && (
                          <span className="px-2 py-0.5 rounded-full bg-[#A3E635] border border-[#18181B] text-[10px] font-heading font-bold text-[#18181B]">
                            🔄 Direct Swap
                          </span>
                        )}
                      </div>

                      <p className="font-body text-xs text-[#18181B]/80 leading-relaxed line-clamp-3 mb-4">
                        {mentor.bio}
                      </p>

                      {/* Teaches / Wants Pills */}
                      <div className="space-y-2 mb-4 bg-[#FAF9F6] p-3 rounded-xl border border-[#18181B]/20">
                        <div>
                          <span className="font-heading font-bold text-[10px] uppercase text-[#18181B]/60 block mb-1">
                            Teaches:
                          </span>
                          <div className="flex flex-wrap gap-1">
                            {mentor.teaches.map((t: string, idx: number) => (
                              <span
                                key={idx}
                                className="px-2 py-0.5 rounded-md bg-[#A3E635]/40 border border-[#18181B] text-[10px] font-heading font-bold text-[#18181B]"
                              >
                                {t}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div>
                          <span className="font-heading font-bold text-[10px] uppercase text-[#18181B]/60 block mb-1">
                            Wants:
                          </span>
                          <div className="flex flex-wrap gap-1">
                            {mentor.wants.map((w: string, idx: number) => (
                              <span
                                key={idx}
                                className="px-2 py-0.5 rounded-md bg-[#8B5CF6]/20 border border-[#18181B] text-[10px] font-heading font-bold text-[#18181B]"
                              >
                                {w}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Card Bottom Actions */}
                    <div className="pt-3 border-t-[1.5px] border-[#18181B]/15 flex items-center justify-between gap-2">
                      <button
                        onClick={() => openMentorProfile(mentor.id)}
                        className="font-heading font-bold text-xs text-[#18181B]/70 hover:text-[#18181B] hover:underline flex items-center gap-1"
                      >
                        <User className="w-3.5 h-3.5" />
                        View Profile
                      </button>

                      <div className="flex items-center gap-2">
                        <Link
                          href="/chat"
                          className="bento-btn-white p-2 text-xs"
                          title="Chat"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                        </Link>

                        <button
                          onClick={() => handleBookSession(mentor)}
                          className="bento-btn-lime px-3 py-1.5 text-xs flex items-center gap-1"
                        >
                          <Zap className="w-3 h-3 fill-current" />
                          Book (1 Spark)
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          /* =================== SUB-VIEW 2: SKILL-BASED COMMUNITIES =================== */
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Left Column: Circles List */}
            <div className="lg:col-span-1 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-heading font-extrabold text-sm text-[#18181B]">Campus Circles (8)</h2>
                <button
                  onClick={() => setCreateCommunityModalOpen(true)}
                  className="bento-btn-white px-2.5 py-1 text-[11px] flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" /> New
                </button>
              </div>

              <div className="space-y-2">
                {communities.map((comm) => {
                  const isSel = selectedCommunity === comm.slug;
                  return (
                    <div
                      key={comm.slug}
                      onClick={() => selectCommunity(comm.slug)}
                      className={`p-3 rounded-xl border-[1.5px] border-[#18181B] cursor-pointer transition-all flex items-center justify-between ${
                        isSel
                          ? "bg-[#18181B] text-white shadow-[3px_3px_0px_#A3E635]"
                          : "bg-white text-[#18181B] hover:bg-[#FAF9F6] shadow-[2px_2px_0px_#18181B]/40"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="text-xl">{comm.icon}</span>
                        <div className="min-w-0">
                          <div className="font-heading font-bold text-xs truncate">{comm.name}</div>
                          <div className={`text-[10px] font-mono ${isSel ? "text-white/60" : "text-[#18181B]/50"}`}>
                            {comm.members} Members
                          </div>
                        </div>
                      </div>
                      <ChevronRight className={`w-4 h-4 ${isSel ? "text-[#A3E635]" : "text-[#18181B]/40"}`} />
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right Column: Selected Circle Workspace */}
            <div className="lg:col-span-3 space-y-6">
              {communityDetail ? (
                <>
                  {/* Circle Hero Banner */}
                  <div className="bg-white border-[2px] border-[#18181B] rounded-2xl shadow-[6px_6px_0px_#18181B] p-6">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="w-14 h-14 rounded-2xl bg-[#A3E635] border-[2px] border-[#18181B] shadow-[3px_3px_0px_#18181B] flex items-center justify-center text-3xl">
                          {communityDetail.icon}
                        </div>
                        <div>
                          <h2 className="font-heading font-extrabold text-2xl text-[#18181B]">
                            {communityDetail.name}
                          </h2>
                          <p className="font-body text-xs text-[#18181B]/70 mt-0.5">
                            {communityDetail.description}
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={handleJoinCommunity}
                        className={`px-4 py-2 rounded-xl font-heading font-bold text-xs border-[1.5px] border-[#18181B] shadow-[2.5px_2.5px_0px_#18181B] transition-all ${
                          communityDetail.user_is_member
                            ? "bg-[#FAF9F6] text-[#18181B] hover:bg-red-50 hover:text-red-600"
                            : "bento-btn-lime"
                        }`}
                      >
                        {communityDetail.user_is_member ? "Joined (Leave)" : "Join Circle (+25 XP)"}
                      </button>
                    </div>

                    {/* Weekly Challenge Banner */}
                    <div className="mt-5 p-4 rounded-xl bg-[#FAF9F6] border-[1.5px] border-[#18181B] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                      <div>
                        <div className="font-heading font-bold text-xs text-[#18181B] flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 text-[#F59E0B]" />
                          Weekly Circle Challenge
                        </div>
                        <div className="font-body text-xs text-[#18181B]/80 mt-0.5">
                          {communityDetail.weekly_challenge}
                        </div>
                      </div>
                      <span className="font-mono text-[11px] font-bold px-2.5 py-1 rounded-full bg-white border border-[#18181B] shrink-0">
                        Ends: {communityDetail.challenge_deadline}
                      </span>
                    </div>

                    {/* Upcoming Group Session Banner */}
                    {communityDetail.group_session && (
                      <div className="mt-3 p-3.5 rounded-xl bg-[#8B5CF6]/10 border-[1.5px] border-[#8B5CF6] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <Calendar className="w-5 h-5 text-[#8B5CF6]" />
                          <div>
                            <div className="font-heading font-bold text-xs text-[#18181B]">
                              {communityDetail.group_session.title}
                            </div>
                            <div className="font-body text-[11px] text-[#18181B]/70">
                              Hosted by {communityDetail.group_session.host_name} • {communityDetail.group_session.scheduled_at}
                            </div>
                          </div>
                        </div>
                        <button
                          onClick={() => toast.success("Group workshop seat reserved! Check your notifications.")}
                          className="bento-btn-violet px-3 py-1.5 text-xs shrink-0"
                        >
                          Reserve Seat ({communityDetail.group_session.current_attendees}/{communityDetail.group_session.max_attendees})
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Live Community Poll */}
                  {communityDetail.poll && (
                    <div className="bg-white border-[2px] border-[#18181B] rounded-2xl shadow-[4px_4px_0px_#18181B] p-5">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="font-heading font-extrabold text-sm text-[#18181B] flex items-center gap-1.5">
                          📊 Live Community Poll: {communityDetail.poll.question}
                        </h3>
                        <span className="text-[11px] font-mono text-[#18181B]/60">
                          {communityDetail.poll.total_votes} total votes
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {communityDetail.poll.options.map((opt: any) => {
                          const isVoted = communityDetail.poll.user_vote === opt.id;
                          return (
                            <button
                              key={opt.id}
                              onClick={() => handleVotePoll(opt.id)}
                              className={`p-3 rounded-xl border-[1.5px] border-[#18181B] text-left transition-all flex items-center justify-between ${
                                isVoted
                                  ? "bg-[#A3E635] shadow-[2.5px_2.5px_0px_#18181B]"
                                  : "bg-[#FAF9F6] hover:bg-white shadow-[2px_2px_0px_#18181B]/30"
                              }`}
                            >
                              <span className="font-heading font-bold text-xs text-[#18181B]">{opt.text}</span>
                              <span className="font-mono text-xs font-bold text-[#18181B]/70 ml-2">
                                {opt.votes}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Filterable Feed Section */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {["All", "Resource", "Question", "Discussion"].map((filter) => (
                          <button
                            key={filter}
                            onClick={() => setPostFilter(filter)}
                            className={`px-3 py-1 rounded-xl font-heading font-bold text-xs border-[1.5px] transition-all ${
                              postFilter === filter
                                ? "bg-[#18181B] text-white border-[#18181B]"
                                : "bg-white text-[#18181B] border-[#18181B]/30 hover:border-[#18181B]"
                            }`}
                          >
                            {filter}
                          </button>
                        ))}
                      </div>

                      <button
                        onClick={() => setNewPostModalOpen(true)}
                        className="bento-btn-lime px-3.5 py-1.5 text-xs flex items-center gap-1.5"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Create Post (+30 XP)
                      </button>
                    </div>

                    {/* Posts List */}
                    <div className="space-y-4">
                      {communityDetail.posts?.filter((p: any) => postFilter === "All" || p.post_type === postFilter).length === 0 ? (
                        <div className="bento-card-flat p-8 text-center bg-white">
                          <MessageSquare className="w-8 h-8 text-[#8B5CF6] mx-auto mb-2" />
                          <h4 className="font-heading font-extrabold text-sm text-[#18181B]">
                            No posts in this circle yet
                          </h4>
                          <p className="font-body text-xs text-[#18181B]/60 mt-0.5 max-w-sm mx-auto">
                            Be the first to share a study tip, project idea, or discussion question!
                          </p>
                          <button
                            onClick={() => setNewPostModalOpen(true)}
                            className="bento-btn-lime px-4 py-2 text-xs inline-flex items-center gap-1.5 mt-4"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            Create First Post (+30 XP)
                          </button>
                        </div>
                      ) : (
                        communityDetail.posts
                          ?.filter((p: any) => postFilter === "All" || p.post_type === postFilter)
                          .map((post: any) => (
                            <div key={post.id} className="bento-card p-5 bg-white">
                              <div className="flex items-start justify-between gap-3 mb-2">
                                <div className="flex items-center gap-2.5">
                                  <img
                                    src={post.author_avatar}
                                    alt={post.author_name}
                                    className="w-8 h-8 rounded-lg border border-[#18181B] object-cover"
                                  />
                                  <div>
                                    <div className="font-heading font-bold text-xs text-[#18181B]">
                                      {post.author_name}
                                    </div>
                                    <div className="text-[10px] font-mono text-[#18181B]/50">{post.created_at}</div>
                                  </div>
                                </div>

                                <span className="px-2 py-0.5 rounded-full bg-[#FAF9F6] border border-[#18181B] font-heading font-bold text-[10px] text-[#8B5CF6]">
                                  {post.post_type}
                                </span>
                              </div>

                              <h4 className="font-heading font-extrabold text-sm text-[#18181B] mb-1.5">
                                {post.title}
                              </h4>
                              <p className="font-body text-xs text-[#18181B]/80 leading-relaxed mb-4">
                                {post.content}
                              </p>

                              {/* Upvote & Comment Actions */}
                              <div className="flex items-center gap-4 pt-3 border-t-[1.5px] border-[#18181B]/15">
                                <button
                                  onClick={() => handleUpvote(post.id)}
                                  className="flex items-center gap-1.5 text-xs font-heading font-bold text-[#18181B] hover:text-[#8B5CF6]"
                                >
                                  <ThumbsUp className="w-3.5 h-3.5" />
                                  <span>{post.upvotes}</span>
                                </button>

                                <span className="flex items-center gap-1.5 text-xs font-heading font-bold text-[#18181B]/60">
                                  <MessageCircle className="w-3.5 h-3.5" />
                                  <span>{post.comments?.length || 0} Replies</span>
                                </span>
                              </div>

                              {/* Existing Comments */}
                              {post.comments && post.comments.length > 0 && (
                                <div className="mt-3 space-y-2 pt-2 border-t border-[#18181B]/10">
                                  {post.comments.map((comm: any) => (
                                    <div key={comm.id} className="p-2.5 rounded-lg bg-[#FAF9F6] text-xs">
                                      <span className="font-heading font-bold text-[#18181B]">
                                        {comm.user_name}:{" "}
                                      </span>
                                      <span className="font-body text-[#18181B]/80">{comm.content}</span>
                                    </div>
                                  ))}
                                </div>
                              )}

                              {/* Add Comment Input */}
                              <div className="mt-3 flex items-center gap-2">
                                <input
                                  type="text"
                                  placeholder="Reply to this thread..."
                                  value={commentInput[post.id] || ""}
                                  onChange={(e) =>
                                    setCommentInput({ ...commentInput, [post.id]: e.target.value })
                                  }
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter") handleAddComment(post.id);
                                  }}
                                  className="flex-1 px-3 py-1.5 rounded-xl border border-[#18181B] text-xs font-body focus:outline-none focus:ring-1 focus:ring-[#8B5CF6]"
                                />
                                <button
                                  onClick={() => handleAddComment(post.id)}
                                  className="bento-btn-lime px-3 py-1.5 text-xs"
                                >
                                  Reply
                                </button>
                              </div>
                            </div>
                          ))
                      )}
                    </div>
                  </div>
                </>
              ) : (
                <div className="p-12 text-center text-[#18181B]/60 font-body text-xs">
                  Loading circles...
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Mentor Profile Modal */}
      {activeProfileModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#18181B]/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white border-[2px] border-[#18181B] rounded-2xl shadow-[8px_8px_0px_#18181B] max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-150">
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#18181B]/15">
              <div className="flex items-center gap-3">
                <img
                  src={activeProfileModal.avatar}
                  alt={activeProfileModal.name}
                  className="w-14 h-14 rounded-2xl border-[1.5px] border-[#18181B] object-cover shadow-[2px_2px_0px_#18181B]"
                />
                <div>
                  <h3 className="font-heading font-extrabold text-lg text-[#18181B]">{activeProfileModal.name}</h3>
                  <p className="font-body text-xs text-[#18181B]/70">{activeProfileModal.college} • {activeProfileModal.major}</p>
                  <div className="font-mono text-xs font-bold text-[#8B5CF6] mt-0.5">
                    🛡️ {activeProfileModal.reliability_score}% Reliability • Lvl {activeProfileModal.level}
                  </div>
                </div>
              </div>
              <button
                onClick={() => setActiveProfileModal(null)}
                className="p-1.5 rounded-lg border border-[#18181B] hover:bg-[#FAF9F6]"
              >
                <X className="w-4 h-4 text-[#18181B]" />
              </button>
            </div>

            <div className="py-4 space-y-4">
              <div>
                <h4 className="font-heading font-bold text-xs uppercase text-[#18181B]/60 mb-1">Bio</h4>
                <p className="font-body text-xs text-[#18181B]/80 leading-relaxed">{activeProfileModal.bio}</p>
              </div>

              <div>
                <h4 className="font-heading font-bold text-xs uppercase text-[#18181B]/60 mb-1.5">Skills Mastered (Teaches)</h4>
                <div className="flex flex-wrap gap-1.5">
                  {activeProfileModal.teaches?.map((s: any, i: number) => (
                    <span key={i} className="px-2.5 py-1 rounded-lg bg-[#A3E635]/40 border border-[#18181B] text-xs font-heading font-bold">
                      {s.name} ({s.proficiency})
                    </span>
                  ))}
                </div>
              </div>

              {/* Published Study Notes */}
              <div>
                <h4 className="font-heading font-bold text-xs uppercase text-[#18181B]/60 mb-1.5">Published Study Notes</h4>
                {activeProfileModal.study_notes?.length === 0 ? (
                  <p className="text-xs text-[#18181B]/60 font-body">No public notes published yet.</p>
                ) : (
                  <div className="space-y-2">
                    {activeProfileModal.study_notes?.map((n: any) => (
                      <div key={n.id} className="p-3 rounded-xl bg-[#FAF9F6] border border-[#18181B] text-xs">
                        <div className="font-heading font-bold text-[#18181B]">{n.title}</div>
                        <div className="font-body text-[#18181B]/70 line-clamp-2 mt-0.5">{n.summary}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-[#18181B]/15 flex justify-end gap-2">
              <button
                onClick={() => setActiveProfileModal(null)}
                className="bento-btn-white px-4 py-2 text-xs"
              >
                Close
              </button>
              <button
                onClick={() => {
                  handleBookSession(activeProfileModal);
                  setActiveProfileModal(null);
                }}
                className="bento-btn-lime px-4 py-2 text-xs flex items-center gap-1.5"
              >
                <Zap className="w-3.5 h-3.5 fill-current" />
                Book Session (1 Spark)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Post Modal */}
      {newPostModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#18181B]/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white border-[2px] border-[#18181B] rounded-2xl shadow-[6px_6px_0px_#18181B] max-w-md w-full p-6 animate-in zoom-in-95 duration-150">
            <h3 className="font-heading font-extrabold text-lg text-[#18181B] mb-3">Publish to Circle</h3>
            <form onSubmit={handleCreatePost} className="space-y-3.5">
              <div>
                <label className="block font-heading font-bold text-xs text-[#18181B] mb-1">Post Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Clean Pandas ETL pipeline cheat-sheet"
                  value={newPostTitle}
                  onChange={(e) => setNewPostTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#18181B] text-xs font-body focus:outline-none focus:ring-1 focus:ring-[#8B5CF6]"
                />
              </div>

              <div>
                <label className="block font-heading font-bold text-xs text-[#18181B] mb-1">Type</label>
                <select
                  value={newPostType}
                  onChange={(e) => setNewPostType(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#18181B] text-xs font-heading font-bold"
                >
                  <option value="Discussion">Discussion</option>
                  <option value="Resource">Resource</option>
                  <option value="Question">Question</option>
                </select>
              </div>

              <div>
                <label className="block font-heading font-bold text-xs text-[#18181B] mb-1">Content</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Share your breakthrough, code snippet or question..."
                  value={newPostContent}
                  onChange={(e) => setNewPostContent(e.target.value)}
                  className="w-full p-3 rounded-xl border border-[#18181B] text-xs font-body focus:outline-none focus:ring-1 focus:ring-[#8B5CF6]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setNewPostModalOpen(false)}
                  className="bento-btn-white px-4 py-2 text-xs"
                >
                  Cancel
                </button>
                <button type="submit" className="bento-btn-lime px-5 py-2 text-xs">
                  Publish Post (+30 XP)
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Community Circle Modal */}
      {createCommunityModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#18181B]/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white border-[2px] border-[#18181B] rounded-2xl shadow-[6px_6px_0px_#18181B] max-w-md w-full p-6 animate-in zoom-in-95 duration-150">
            <h3 className="font-heading font-extrabold text-lg text-[#18181B] mb-3">Create New Community Circle</h3>
            <form onSubmit={handleCreateCommunity} className="space-y-3.5">
              <div>
                <label className="block font-heading font-bold text-xs text-[#18181B] mb-1">Circle Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Flutter Mobile Builders"
                  value={newCommName}
                  onChange={(e) => setNewCommName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#18181B] text-xs font-body focus:outline-none focus:ring-1 focus:ring-[#8B5CF6]"
                />
              </div>

              <div>
                <label className="block font-heading font-bold text-xs text-[#18181B] mb-1">Category</label>
                <select
                  value={newCommCat}
                  onChange={(e) => setNewCommCat(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#18181B] text-xs font-heading font-bold"
                >
                  <option value="Web & DSA">Web & DSA</option>
                  <option value="Data & AI">Data & AI</option>
                  <option value="UI/UX & Photo">UI/UX & Photo</option>
                  <option value="Speaking & Marketing">Speaking & Marketing</option>
                </select>
              </div>

              <div>
                <label className="block font-heading font-bold text-xs text-[#18181B] mb-1">Description</label>
                <textarea
                  rows={3}
                  required
                  placeholder="What will members learn, practice and build together?"
                  value={newCommDesc}
                  onChange={(e) => setNewCommDesc(e.target.value)}
                  className="w-full p-3 rounded-xl border border-[#18181B] text-xs font-body focus:outline-none focus:ring-1 focus:ring-[#8B5CF6]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateCommunityModalOpen(false)}
                  className="bento-btn-white px-4 py-2 text-xs"
                >
                  Cancel
                </button>
                <button type="submit" className="bento-btn-lime px-5 py-2 text-xs">
                  Create Circle (+100 XP)
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 1-on-1 Session Booking Modal */}
      {bookingModalOpen && bookingMentor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#18181B]/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white border-[2px] border-[#18181B] rounded-2xl shadow-[8px_8px_0px_#18181B] max-w-lg w-full p-6 animate-in zoom-in-95 duration-150 space-y-5">
            <div className="flex items-start justify-between pb-3 border-b border-[#18181B]/15">
              <div className="flex items-center gap-3">
                <img
                  src={bookingMentor.avatar || bookingMentor.avatar_url || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150"}
                  alt={bookingMentor.name || bookingMentor.full_name}
                  className="w-12 h-12 rounded-xl border border-[#18181B] object-cover"
                />
                <div>
                  <h3 className="font-heading font-extrabold text-base text-[#18181B]">
                    Book 1-on-1 with {bookingMentor.name || bookingMentor.full_name}
                  </h3>
                  <p className="font-body text-xs text-[#18181B]/60">
                    {bookingMentor.college || bookingMentor.college_name} • {bookingMentor.reliability_score ?? 100}% Reliability
                  </p>
                </div>
              </div>
              <button
                onClick={() => setBookingModalOpen(false)}
                className="p-1 rounded-lg hover:bg-gray-100 text-[#18181B]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmBooking} className="space-y-4">
              <div>
                <label className="block font-heading font-bold text-xs uppercase tracking-wider text-[#18181B] mb-1">
                  Skill or Topic to Learn
                </label>
                <input
                  type="text"
                  required
                  value={bookingSkill}
                  onChange={(e) => setBookingSkill(e.target.value)}
                  placeholder="e.g. Python Pandas, React Hooks, DSA Trees..."
                  className="w-full px-3.5 py-2.5 rounded-xl border-[1.5px] border-[#18181B] font-body text-xs text-[#18181B] focus:outline-none focus:ring-2 focus:ring-[#A3E635]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-heading font-bold text-xs uppercase tracking-wider text-[#18181B] mb-1">
                    Preferred Timing
                  </label>
                  <select
                    value={bookingTiming}
                    onChange={(e) => setBookingTiming(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border-[1.5px] border-[#18181B] font-body text-xs bg-white text-[#18181B]"
                  >
                    <option value="Today, 7:00 PM">Today, 7:00 PM</option>
                    <option value="Today, 9:00 PM">Today, 9:00 PM</option>
                    <option value="Tomorrow, 4:00 PM">Tomorrow, 4:00 PM</option>
                    <option value="Tomorrow, 8:00 PM">Tomorrow, 8:00 PM</option>
                    <option value="Weekend Flexible">Weekend Flexible</option>
                  </select>
                </div>

                <div>
                  <label className="block font-heading font-bold text-xs uppercase tracking-wider text-[#18181B] mb-1">
                    Session Duration
                  </label>
                  <div className="px-3 py-2 rounded-xl border-[1.5px] border-[#18181B] bg-[#FAF9F6] font-mono text-xs font-bold text-[#18181B] flex items-center justify-between">
                    <span>20 Minutes</span>
                    <span className="text-[10px] text-[#8B5CF6]">⚡ 1 Spark</span>
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#FAF9F6] border-[1.5px] border-[#18181B] flex items-center justify-between text-xs">
                <span className="font-heading font-bold text-[#18181B]">Skill Credit Offer</span>
                <span className="font-mono font-extrabold text-[#18181B] px-2.5 py-1 rounded-lg bg-[#A3E635] border border-[#18181B]">
                  1 ⚡ Spark
                </span>
              </div>

              <div className="flex justify-end gap-2.5 pt-2 border-t border-[#18181B]/15">
                <button
                  type="button"
                  onClick={() => setBookingModalOpen(false)}
                  className="bento-btn-white px-4 py-2 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={bookingSubmitting}
                  className="bento-btn-lime px-5 py-2 text-xs font-bold flex items-center gap-1.5"
                >
                  <Zap className="w-3.5 h-3.5 fill-current" />
                  {bookingSubmitting ? "Reserving..." : "Confirm & Send Request (1 Spark)"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function DiscoverPage() {
  return (
    <RouteGuard>
      <Suspense fallback={<div className="min-h-screen bg-[#FAF9F6] p-8 text-center font-heading text-xs">Loading discover hub...</div>}>
        <DiscoverContent />
      </Suspense>
    </RouteGuard>
  );
}
