"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Zap,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Plus,
  X,
  Code2,
  PenTool,
  Clock,
  Calendar,
  Sparkles,
  Target,
  BookOpen,
  ShieldCheck,
  Users
} from "lucide-react";
import { fetchApi, setUser, getUser, getToken } from "@/lib/api";
import { useToast } from "@/components/ToastContext";

export default function OnboardingPage() {
  const router = useRouter();
  const { toast } = useToast();

  const [currentStep, setCurrentStep] = useState<1 | 2>(1);
  const [loading, setLoading] = useState(false);

  // Authentication check & live sync
  useEffect(() => {
    const token = getToken();
    const user = getUser();
    if (!token || !user) {
      router.replace("/login");
      return;
    }
    if (user.onboarded) {
      router.replace("/dashboard");
      return;
    }

    // Sync live state from backend to prevent stale localStorage locks
    fetchApi("/api/auth/me")
      .then((liveUser) => {
        if (liveUser) {
          setUser(liveUser);
          if (liveUser.onboarded) {
            router.replace("/dashboard");
          }
        }
      })
      .catch(() => {});
  }, [router]);

  // Step 1 Form Data (Skills & Milestones)
  const [skillsToLearn, setSkillsToLearn] = useState<string[]>(["Python", "Pandas"]);
  const [newLearnInput, setNewLearnInput] = useState("");
  const [skillsToTeach, setSkillsToTeach] = useState<string[]>(["React", "TypeScript"]);
  const [newTeachInput, setNewTeachInput] = useState("");
  const [currentLevel, setCurrentLevel] = useState("Intermediate");
  const [targetLevel, setTargetLevel] = useState("Internship Ready");
  const [whyLearn, setWhyLearn] = useState("Build automated data pipelines & prepare for summer engineering internships");
  const [learningGoal, setLearningGoal] = useState("6 Weeks - Ship reproducible capstone portfolio");

  // Step 2 Form Data (Schedule & Modality)
  const [learningStyle, setLearningStyle] = useState("1-on-1 Sprints");
  const [hoursPerWeek, setHoursPerWeek] = useState(6.0);
  const [sessionTimings, setSessionTimings] = useState("Evenings");
  const [locationPref, setLocationPref] = useState("Online");
  const [pledgeChecked, setPledgeChecked] = useState(true);

  const addLearnSkill = () => {
    if (newLearnInput.trim() && !skillsToLearn.includes(newLearnInput.trim())) {
      setSkillsToLearn([...skillsToLearn, newLearnInput.trim()]);
      setNewLearnInput("");
    }
  };

  const removeLearnSkill = (s: string) => {
    setSkillsToLearn(skillsToLearn.filter((item) => item !== s));
  };

  const addTeachSkill = () => {
    if (newTeachInput.trim() && !skillsToTeach.includes(newTeachInput.trim())) {
      setSkillsToTeach([...skillsToTeach, newTeachInput.trim()]);
      setNewTeachInput("");
    }
  };

  const removeTeachSkill = (s: string) => {
    setSkillsToTeach(skillsToTeach.filter((item) => item !== s));
  };

  const handleSubmit = async () => {
    if (!pledgeChecked) {
      toast.warning("Please confirm the GrowVia Safety & Peer Commitment Pledge to finish setup.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetchApi("/api/auth/onboarding", {
        method: "POST",
        body: JSON.stringify({
          skills_to_learn: skillsToLearn,
          skills_to_teach: skillsToTeach,
          current_knowledge_level: currentLevel,
          target_level: targetLevel,
          why_learn: whyLearn,
          preferred_learning_style: learningStyle,
          hours_per_week: Number(hoursPerWeek),
          session_timings: sessionTimings,
          location_preference: locationPref,
          learning_goal: learningGoal,
        }),
      });

      if (res?.user) {
        setUser(res.user);
      } else {
        const live = await fetchApi("/api/auth/me");
        if (live) setUser(live);
      }
      toast.spark("2 Starting Sparks Claimed! 100% Reliability Initialized ⚡");
      router.push("/dashboard");
    } catch (err: any) {
      // Check if user is already onboarded on backend
      try {
        const live = await fetchApi("/api/auth/me");
        if (live && live.onboarded) {
          setUser(live);
          toast.spark("2 Starting Sparks Claimed! Entering Dashboard ⚡");
          router.push("/dashboard");
          return;
        }
      } catch {}
      toast.error(err.message || "Failed to complete onboarding");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#18181B] py-12 px-4 sm:px-6 lg:px-8 selection:bg-[#A3E635] selection:text-[#18181B]">
      <div className="max-w-2xl mx-auto">
        {/* Header & Step Pill Indicator */}
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-[#A3E635] border-[2px] border-[#18181B] shadow-[3.5px_3.5px_0px_#18181B] flex items-center justify-center font-heading font-black text-2xl mx-auto mb-3">
            ⚡
          </div>
          <h1 className="font-heading font-black text-3xl text-[#18181B]">
            GrowVia Personalization Wizard
          </h1>
          <p className="font-body text-xs text-[#18181B]/70 mt-1">
            Complete your skill profile to claim your <strong>2 starting ⚡ Sparks</strong> and initialize your <strong>100% Reliability Score</strong>
          </p>

          {/* Stepper Indicator */}
          <div className="flex items-center justify-center gap-3 mt-6">
            <button
              type="button"
              onClick={() => setCurrentStep(1)}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-full border-[1.5px] border-[#18181B] text-xs font-heading font-bold shadow-[2px_2px_0px_#18181B] transition-all ${
                currentStep === 1 ? "bg-[#A3E635] text-[#18181B]" : "bg-white text-[#18181B]/60"
              }`}
            >
              <span>1</span> Skills & Goals
            </button>
            <div className="w-8 h-[2px] bg-[#18181B]" />
            <button
              type="button"
              onClick={() => setCurrentStep(2)}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-full border-[1.5px] border-[#18181B] text-xs font-heading font-bold shadow-[2px_2px_0px_#18181B] transition-all ${
                currentStep === 2 ? "bg-[#8B5CF6] text-white" : "bg-white text-[#18181B]/60"
              }`}
            >
              <span>2</span> Schedule & Format
            </button>
          </div>
        </div>

        {/* Card Container */}
        <div className="bg-white border-[2px] border-[#18181B] rounded-3xl shadow-[6px_6px_0px_#18181B] p-6 sm:p-8">
          {currentStep === 1 ? (
            <div className="space-y-6">
              {/* Question 1: Skills to Learn */}
              <div>
                <label className="block font-heading font-bold text-xs text-[#18181B] mb-1.5">
                  1. What skills do you want to learn? (Tag Selector)
                </label>
                <div className="flex flex-wrap gap-2 mb-2 p-2.5 rounded-xl border-[1.5px] border-[#18181B] bg-[#FAF9F6]">
                  {skillsToLearn.map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#8B5CF6] text-white border-[1px] border-[#18181B] text-xs font-heading font-bold shadow-[1.5px_1.5px_0px_#18181B]"
                    >
                      {skill}
                      <button type="button" onClick={() => removeLearnSkill(skill)}>
                        <X className="w-3 h-3 hover:opacity-80" />
                      </button>
                    </span>
                  ))}
                  <div className="flex items-center gap-1 min-w-[140px] flex-1">
                    <input
                      type="text"
                      placeholder="e.g. PyTorch, SQL, Flutter..."
                      value={newLearnInput}
                      onChange={(e) => setNewLearnInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          addLearnSkill();
                        }
                      }}
                      className="bg-transparent text-xs font-body focus:outline-none w-full"
                    />
                    <button
                      type="button"
                      onClick={addLearnSkill}
                      className="p-1 rounded-lg bg-white border border-[#18181B] text-[#18181B] hover:bg-[#A3E635]"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Question 2: Skills to Teach */}
              <div>
                <label className="block font-heading font-bold text-xs text-[#18181B] mb-1.5">
                  2. What skills can you teach? (Earn Sparks by mentoring peers)
                </label>
                <div className="flex flex-wrap gap-2 mb-2 p-2.5 rounded-xl border-[1.5px] border-[#18181B] bg-[#FAF9F6]">
                  {skillsToTeach.map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#A3E635] text-[#18181B] border-[1px] border-[#18181B] text-xs font-heading font-bold shadow-[1.5px_1.5px_0px_#18181B]"
                    >
                      {skill}
                      <button type="button" onClick={() => removeTeachSkill(skill)}>
                        <X className="w-3 h-3 hover:opacity-80" />
                      </button>
                    </span>
                  ))}
                  <div className="flex items-center gap-1 min-w-[140px] flex-1">
                    <input
                      type="text"
                      placeholder="e.g. React, Figma, Speaking, Writing..."
                      value={newTeachInput}
                      onChange={(e) => setNewTeachInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          addTeachSkill();
                        }
                      }}
                      className="bg-transparent text-xs font-body focus:outline-none w-full"
                    />
                    <button
                      type="button"
                      onClick={addTeachSkill}
                      className="p-1 rounded-lg bg-white border border-[#18181B] text-[#18181B] hover:bg-[#A3E635]"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Question 3: Current Knowledge Level */}
              <div>
                <label className="block font-heading font-bold text-xs text-[#18181B] mb-2">
                  3. Current Knowledge Level
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  {["Beginner", "Intermediate", "Advanced"].map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setCurrentLevel(lvl)}
                      className={`p-3 rounded-xl border-[1.5px] border-[#18181B] font-heading font-bold text-xs transition-all ${
                        currentLevel === lvl
                          ? "bg-[#18181B] text-white shadow-[3px_3px_0px_#A3E635]"
                          : "bg-[#FAF9F6] text-[#18181B] hover:bg-white shadow-[2px_2px_0px_#18181B]/40"
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              {/* Question 4: Target Level */}
              <div>
                <label className="block font-heading font-bold text-xs text-[#18181B] mb-2">
                  4. Target Milestone Level
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  {["Project Ready", "Internship Ready", "Expert Mentor"].map((tgt) => (
                    <button
                      key={tgt}
                      type="button"
                      onClick={() => setTargetLevel(tgt)}
                      className={`p-3 rounded-xl border-[1.5px] border-[#18181B] font-heading font-bold text-xs transition-all ${
                        targetLevel === tgt
                          ? "bg-[#8B5CF6] text-white shadow-[3px_3px_0px_#18181B]"
                          : "bg-[#FAF9F6] text-[#18181B] hover:bg-white shadow-[2px_2px_0px_#18181B]/40"
                      }`}
                    >
                      {tgt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Question 5: Why do you want to learn this skill? */}
              <div>
                <label className="block font-heading font-bold text-xs text-[#18181B] mb-1.5">
                  5. Why do you want to learn this skill? & Target Deadline
                </label>
                <div className="space-y-2">
                  <textarea
                    rows={2}
                    value={whyLearn}
                    onChange={(e) => setWhyLearn(e.target.value)}
                    placeholder="e.g. Master Python data science to crack summer internship interviews"
                    className="w-full p-3 rounded-xl border-[1.5px] border-[#18181B] text-xs font-body text-[#18181B] focus:outline-none focus:ring-2 focus:ring-[#8B5CF6] shadow-[2px_2px_0px_#18181B]/30"
                  />
                  <input
                    type="text"
                    value={learningGoal}
                    onChange={(e) => setLearningGoal(e.target.value)}
                    placeholder="Target deadline: e.g. 6 Weeks to complete project portfolio"
                    className="w-full px-3.5 py-2.5 rounded-xl border-[1.5px] border-[#18181B] text-xs font-body text-[#18181B] focus:outline-none focus:ring-2 focus:ring-[#8B5CF6] shadow-[2px_2px_0px_#18181B]/30"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => setCurrentStep(2)}
                  className="bento-btn-lime px-6 py-2.5 text-xs flex items-center gap-2"
                >
                  Next: Schedule & Format
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Question 6: Preferred Learning Style */}
              <div>
                <label className="block font-heading font-bold text-xs text-[#18181B] mb-2">
                  6. Preferred Learning Style
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    { id: "1-on-1 Sprints", icon: Code2, desc: "Fast-paced 20-min collaborative live coding" },
                    { id: "Code/Screen Review", icon: PenTool, desc: "Architectural feedback & pair debugging" },
                    { id: "Group Workshops", icon: Users, desc: "Community cohort sessions & live challenges" },
                  ].map((style) => {
                    const IconComp = style.icon;
                    const isSel = learningStyle === style.id;
                    return (
                      <div
                        key={style.id}
                        onClick={() => setLearningStyle(style.id)}
                        className={`p-3.5 rounded-xl border-[1.5px] border-[#18181B] cursor-pointer transition-all ${
                          isSel
                            ? "bg-[#A3E635]/30 border-[#18181B] shadow-[4px_4px_0px_#18181B]"
                            : "bg-[#FAF9F6] hover:bg-white shadow-[2px_2px_0px_#18181B]/40"
                        }`}
                      >
                        <IconComp className={`w-5 h-5 mb-2 ${isSel ? "text-[#18181B]" : "text-[#8B5CF6]"}`} />
                        <div className="font-heading font-bold text-xs text-[#18181B]">{style.id}</div>
                        <div className="font-body text-[11px] text-[#18181B]/70 mt-1 leading-snug">{style.desc}</div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Question 7: Hours per week */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="font-heading font-bold text-xs text-[#18181B]">
                    7. Weekly Hours Available
                  </label>
                  <span className="font-mono font-bold text-xs px-2.5 py-0.5 rounded-full bg-[#A3E635] border border-[#18181B]">
                    {hoursPerWeek} hrs / week
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={25}
                  step={0.5}
                  value={hoursPerWeek}
                  onChange={(e) => setHoursPerWeek(parseFloat(e.target.value))}
                  className="w-full accent-[#8B5CF6] cursor-pointer"
                />
                <div className="flex justify-between text-[10px] font-mono text-[#18181B]/50 mt-1">
                  <span>1 hr (Light)</span>
                  <span>5-10 hrs (Recommended)</span>
                  <span>25 hrs (Intensive)</span>
                </div>
              </div>

              {/* Question 8: Preferred Session Timings */}
              <div>
                <label className="block font-heading font-bold text-xs text-[#18181B] mb-2">
                  8. Preferred Session Timings
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  {["Evenings", "Afternoons", "Weekends"].map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setSessionTimings(t)}
                      className={`p-3 rounded-xl border-[1.5px] border-[#18181B] font-heading font-bold text-xs transition-all ${
                        sessionTimings === t
                          ? "bg-[#18181B] text-white shadow-[3px_3px_0px_#A3E635]"
                          : "bg-[#FAF9F6] text-[#18181B] hover:bg-white shadow-[2px_2px_0px_#18181B]/40"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {/* Question 9: Online or Offline Preference */}
              <div>
                <label className="block font-heading font-bold text-xs text-[#18181B] mb-2">
                  9. Learning Modality Preference
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  {["Online", "Offline", "Hybrid"].map((loc) => (
                    <button
                      key={loc}
                      type="button"
                      onClick={() => setLocationPref(loc)}
                      className={`p-3 rounded-xl border-[1.5px] border-[#18181B] font-heading font-bold text-xs transition-all ${
                        locationPref === loc
                          ? "bg-[#8B5CF6] text-white shadow-[3px_3px_0px_#18181B]"
                          : "bg-[#FAF9F6] text-[#18181B] hover:bg-white shadow-[2px_2px_0px_#18181B]/40"
                      }`}
                    >
                      {loc}
                    </button>
                  ))}
                </div>
              </div>

              {/* Question 10: Safety & Commitment Pledge */}
              <div className="p-3.5 rounded-xl bg-[#A3E635]/20 border-[1.5px] border-[#18181B] flex items-start gap-2.5">
                <input
                  type="checkbox"
                  id="finalPledge"
                  checked={pledgeChecked}
                  onChange={(e) => setPledgeChecked(e.target.checked)}
                  className="rounded border-[#18181B] accent-[#8B5CF6] mt-0.5 cursor-pointer shrink-0"
                />
                <label htmlFor="finalPledge" className="font-body text-xs text-[#18181B] leading-relaxed cursor-pointer">
                  <strong>10. Peer Commitment & Trust Pledge:</strong> I commit to honoring scheduled 20-min peer sessions, showing up on time, respecting safety guardrails, and maintaining a 95%+ reliability rating.
                </label>
              </div>

              {/* Bottom Actions */}
              <div className="pt-4 flex items-center justify-between border-t-[1.5px] border-[#18181B]/15">
                <button
                  type="button"
                  onClick={() => setCurrentStep(1)}
                  className="bento-btn-white px-4 py-2.5 text-xs flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Back
                </button>

                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={loading}
                  className="bento-btn-lime px-6 py-2.5 text-xs flex items-center gap-2"
                >
                  {loading ? "Initializing..." : "Claim 2 ⚡ Sparks & Enter Dashboard"}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
