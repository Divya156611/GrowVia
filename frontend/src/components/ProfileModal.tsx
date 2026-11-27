"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  User,
  GraduationCap,
  BookOpen,
  Sparkles,
  Zap,
  Save,
  Plus,
  Trash2,
  Check,
  CheckCircle2,
  Image as ImageIcon
} from "lucide-react";
import { fetchApi, getUser, setUser } from "@/lib/api";
import { useToast } from "@/components/ToastContext";

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved?: (updatedUser: any) => void;
}

const PRESET_AVATARS = [
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
  "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150",
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150",
  "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150",
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150",
];

export default function ProfileModal({ isOpen, onClose, onSaved }: ProfileModalProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  // Form State
  const [fullName, setFullName] = useState("");
  const [collegeName, setCollegeName] = useState("");
  const [major, setMajor] = useState("");
  const [bio, setBio] = useState("");
  const [avatarUrl, setAvatarUrl] = useState(PRESET_AVATARS[0]);
  const [preferredStyle, setPreferredStyle] = useState("1-on-1 Sprints");
  const [hoursPerWeek, setHoursPerWeek] = useState(6.0);
  const [sessionTimings, setSessionTimings] = useState("Evenings");
  const [learningGoal, setLearningGoal] = useState("");

  // Skills State
  const [skillsToLearn, setSkillsToLearn] = useState<string[]>([]);
  const [newLearnSkill, setNewLearnSkill] = useState("");

  const [skillsToTeach, setSkillsToTeach] = useState<string[]>([]);
  const [newTeachSkill, setNewTeachSkill] = useState("");

  useEffect(() => {
    if (isOpen) {
      const user = getUser();
      if (user) {
        setFullName(user.full_name || "");
        setCollegeName(user.college_name || "");
        setMajor(user.major || "");
        setBio(user.bio || "");
        setAvatarUrl(user.avatar_url || PRESET_AVATARS[0]);
        setPreferredStyle(user.preferred_learning_style || "1-on-1 Sprints");
        setHoursPerWeek(user.hours_per_week || 6.0);
        setSessionTimings(user.session_timings || "Evenings");
        setLearningGoal(user.learning_goal || "");
        setSkillsToLearn(user.skills_to_learn || ["Python", "Machine Learning"]);
        setSkillsToTeach(user.skills_to_teach || ["React", "TypeScript"]);
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleAddLearnSkill = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const clean = newLearnSkill.trim();
    if (clean && !skillsToLearn.includes(clean)) {
      setSkillsToLearn([...skillsToLearn, clean]);
      setNewLearnSkill("");
    }
  };

  const handleRemoveLearnSkill = (skill: string) => {
    setSkillsToLearn(skillsToLearn.filter((s) => s !== skill));
  };

  const handleAddTeachSkill = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const clean = newTeachSkill.trim();
    if (clean && !skillsToTeach.includes(clean)) {
      setSkillsToTeach([...skillsToTeach, clean]);
      setNewTeachSkill("");
    }
  };

  const handleRemoveTeachSkill = (skill: string) => {
    setSkillsToTeach(skillsToTeach.filter((s) => s !== skill));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      toast.error("Full name cannot be empty");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        full_name: fullName.trim(),
        college_name: collegeName.trim(),
        major: major.trim(),
        bio: bio.trim(),
        avatar_url: avatarUrl.trim(),
        preferred_learning_style: preferredStyle,
        hours_per_week: Number(hoursPerWeek),
        session_timings: sessionTimings,
        learning_goal: learningGoal.trim(),
        skills_to_learn: skillsToLearn,
        skills_to_teach: skillsToTeach,
      };

      const res = await fetchApi("/api/auth/profile", {
        method: "PUT",
        body: JSON.stringify(payload),
      });

      // Update local storage and notify all active components
      setUser(res.user);
      window.dispatchEvent(new Event("growvia_user_updated"));

      toast.success(res.message || "Profile updated successfully! ⚡");
      if (onSaved) onSaved(res.user);
      onClose();
    } catch (err: any) {
      toast.error(err.message || "Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#18181B]/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-white border-[2px] border-[#18181B] rounded-2xl shadow-[8px_8px_0px_#18181B] max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b-[2px] border-[#18181B] p-5 flex items-center justify-between z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#A3E635] border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] flex items-center justify-center font-heading font-black text-lg">
              ⚡
            </div>
            <div>
              <h2 className="font-heading font-extrabold text-lg text-[#18181B]">
                Edit Scholar Profile
              </h2>
              <p className="font-body text-xs text-[#18181B]/70">
                Update your identity, university info, and mentorship skills.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl border-[1.5px] border-[#18181B] bg-[#FAF9F6] hover:bg-red-100 hover:border-red-600 hover:text-red-600 transition-all shadow-[2px_2px_0px_#18181B]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSave} className="p-6 space-y-6">
          {/* Avatar Selector */}
          <div>
            <label className="block font-heading font-bold text-xs uppercase tracking-wider text-[#18181B] mb-2">
              Choose Avatar
            </label>
            <div className="flex flex-wrap items-center gap-3">
              {PRESET_AVATARS.map((url, i) => (
                <button
                  type="button"
                  key={i}
                  onClick={() => setAvatarUrl(url)}
                  className={`relative rounded-xl border-[2px] overflow-hidden transition-all ${
                    avatarUrl === url
                      ? "border-[#18181B] shadow-[3px_3px_0px_#A3E635] scale-105"
                      : "border-[#18181B]/30 hover:border-[#18181B]"
                  }`}
                >
                  <img src={url} alt={`avatar ${i}`} className="w-12 h-12 object-cover" />
                  {avatarUrl === url && (
                    <div className="absolute inset-0 bg-[#A3E635]/20 flex items-center justify-center">
                      <Check className="w-4 h-4 text-[#18181B] stroke-[3]" />
                    </div>
                  )}
                </button>
              ))}
            </div>
            <input
              type="text"
              placeholder="Or enter custom image URL..."
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              className="mt-2 w-full px-3 py-2 rounded-xl border-[1.5px] border-[#18181B] font-body text-xs focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]"
            />
          </div>

          {/* Name & Academic Credentials */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-heading font-bold text-xs uppercase tracking-wider text-[#18181B] mb-1.5">
                Full Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Divya Bisht"
                className="w-full px-3.5 py-2.5 rounded-xl border-[1.5px] border-[#18181B] font-body text-sm font-semibold text-[#18181B] focus:outline-none focus:ring-2 focus:ring-[#A3E635]"
              />
            </div>

            <div>
              <label className="block font-heading font-bold text-xs uppercase tracking-wider text-[#18181B] mb-1.5">
                College / University
              </label>
              <input
                type="text"
                value={collegeName}
                onChange={(e) => setCollegeName(e.target.value)}
                placeholder="e.g. National Tech University"
                className="w-full px-3.5 py-2.5 rounded-xl border-[1.5px] border-[#18181B] font-body text-sm text-[#18181B] focus:outline-none focus:ring-2 focus:ring-[#A3E635]"
              />
            </div>

            <div>
              <label className="block font-heading font-bold text-xs uppercase tracking-wider text-[#18181B] mb-1.5">
                Major / Degree
              </label>
              <input
                type="text"
                value={major}
                onChange={(e) => setMajor(e.target.value)}
                placeholder="e.g. Computer Science & AI"
                className="w-full px-3.5 py-2.5 rounded-xl border-[1.5px] border-[#18181B] font-body text-sm text-[#18181B] focus:outline-none focus:ring-2 focus:ring-[#A3E635]"
              />
            </div>

            <div>
              <label className="block font-heading font-bold text-xs uppercase tracking-wider text-[#18181B] mb-1.5">
                Session Availability
              </label>
              <select
                value={sessionTimings}
                onChange={(e) => setSessionTimings(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border-[1.5px] border-[#18181B] font-body text-sm text-[#18181B] bg-white focus:outline-none focus:ring-2 focus:ring-[#A3E635]"
              >
                <option value="Evenings">Evenings (6 PM - 10 PM)</option>
                <option value="Afternoons">Afternoons (12 PM - 5 PM)</option>
                <option value="Weekends">Weekends Flexible</option>
                <option value="Flexible">Anytime Peer Request</option>
              </select>
            </div>
          </div>

          {/* Bio / Headline */}
          <div>
            <label className="block font-heading font-bold text-xs uppercase tracking-wider text-[#18181B] mb-1.5">
              Bio & Focus
            </label>
            <textarea
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Short bio about what you're passionate about..."
              className="w-full px-3.5 py-2.5 rounded-xl border-[1.5px] border-[#18181B] font-body text-xs text-[#18181B] focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]"
            />
          </div>

          {/* Skills to Learn (Tags) */}
          <div className="p-4 rounded-xl bg-[#FAF9F6] border-[1.5px] border-[#18181B] space-y-3">
            <div className="flex items-center justify-between">
              <label className="font-heading font-bold text-xs uppercase tracking-wider text-[#18181B] flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#8B5CF6]" />
                Skills You Want to Learn
              </label>
              <span className="font-mono text-[10px] text-[#18181B]/60">
                {skillsToLearn.length} skills listed
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {skillsToLearn.map((skill, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#18181B] font-mono text-xs font-semibold text-[#18181B] shadow-[2px_2px_0px_#8B5CF6]"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() => handleRemoveLearnSkill(skill)}
                    className="hover:text-red-600 transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Add a skill you want to learn (e.g. Next.js, Rust)..."
                value={newLearnSkill}
                onChange={(e) => setNewLearnSkill(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddLearnSkill();
                  }
                }}
                className="flex-1 px-3 py-2 rounded-xl border border-[#18181B] font-body text-xs focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]"
              />
              <button
                type="button"
                onClick={handleAddLearnSkill}
                className="px-3 py-2 rounded-xl bg-[#8B5CF6] text-white border border-[#18181B] font-heading font-bold text-xs flex items-center gap-1 shadow-[2px_2px_0px_#18181B]"
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </div>
          </div>

          {/* Skills to Teach (Tags) */}
          <div className="p-4 rounded-xl bg-[#FAF9F6] border-[1.5px] border-[#18181B] space-y-3">
            <div className="flex items-center justify-between">
              <label className="font-heading font-bold text-xs uppercase tracking-wider text-[#18181B] flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#A3E635]" />
                Skills You Can Teach & Mentor
              </label>
              <span className="font-mono text-[10px] text-[#18181B]/60">
                {skillsToTeach.length} skills listed
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {skillsToTeach.map((skill, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#18181B] font-mono text-xs font-semibold text-[#18181B] shadow-[2px_2px_0px_#A3E635]"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() => handleRemoveTeachSkill(skill)}
                    className="hover:text-red-600 transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Add a skill you can teach (e.g. Python, SQL, Figma)..."
                value={newTeachSkill}
                onChange={(e) => setNewTeachSkill(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddTeachSkill();
                  }
                }}
                className="flex-1 px-3 py-2 rounded-xl border border-[#18181B] font-body text-xs focus:outline-none focus:ring-2 focus:ring-[#A3E635]"
              />
              <button
                type="button"
                onClick={handleAddTeachSkill}
                className="px-3 py-2 rounded-xl bg-[#A3E635] text-[#18181B] border border-[#18181B] font-heading font-bold text-xs flex items-center gap-1 shadow-[2px_2px_0px_#18181B]"
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-4 border-t border-[#18181B]/15 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-[#18181B] font-heading font-bold text-xs text-[#18181B] hover:bg-gray-100 transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="bento-btn-lime px-5 py-2.5 text-xs font-bold flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              {loading ? "Saving Changes..." : "Save Profile ⚡"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
