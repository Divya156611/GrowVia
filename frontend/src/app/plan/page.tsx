"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Compass,
  Sparkles,
  CheckCircle2,
  Circle,
  Edit2,
  Users,
  Clock,
  BookOpen,
  Target,
  ArrowRight,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  X,
  Plus,
  Share2
} from "lucide-react";
import Navbar from "@/components/Navbar";
import RouteGuard from "@/components/RouteGuard";
import { fetchApi, getUser } from "@/lib/api";
import { useToast } from "@/components/ToastContext";

export default function PlanPage() {
  const { toast } = useToast();

  const [roadmaps, setRoadmaps] = useState<any[]>([]);
  const [activeRoadmap, setActiveRoadmap] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const [generatorOpen, setGeneratorOpen] = useState(false);

  // Generator inputs
  const [skill, setSkill] = useState("Python for Data Analysis");
  const [currentLevel, setCurrentLevel] = useState("Intermediate");
  const [targetLevel, setTargetLevel] = useState("Internship Ready");
  const [hoursPerWeek, setHoursPerWeek] = useState(6.0);
  const [deadline, setDeadline] = useState("6 Weeks");
  const [purpose, setPurpose] = useState("Land a Summer 2027 ML Engineering Internship & build real-world portfolio");

  // Inline edit module state
  const [editingModule, setEditingModule] = useState<any | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editMilestone, setEditMilestone] = useState("");
  const [editPractice, setEditPractice] = useState("");
  const [editResource, setEditResource] = useState("");
  const [editDuration, setEditDuration] = useState("");

  useEffect(() => {
    const user = getUser();
    if (user?.skills_to_learn && user.skills_to_learn.length > 0) {
      setSkill(user.skills_to_learn[0]);
    }
    loadRoadmaps();
  }, []);

  const loadRoadmaps = async () => {
    try {
      const res = await fetchApi("/api/roadmaps");
      setRoadmaps(res || []);
      if (res && res.length > 0) {
        if (typeof window !== "undefined") {
          const params = new URLSearchParams(window.location.search);
          const rId = params.get("roadmap");
          if (rId) {
            const matched = res.find((r: any) => String(r.id) === rId);
            if (matched) {
              setActiveRoadmap(matched);
              return;
            }
          }
        }
        setActiveRoadmap(res[0]);
      }
    } catch {}
  };

  const handleShareRoadmap = () => {
    if (!activeRoadmap) return;
    const url = `${window.location.origin}/roadmap/${activeRoadmap.id}`;
    navigator.clipboard.writeText(url);
    toast.success("Roadmap link copied to clipboard! Share your progress with peers.");
  };

  const handleGenerateRoadmap = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetchApi("/api/roadmaps/generate", {
        method: "POST",
        body: JSON.stringify({
          skill,
          current_level: currentLevel,
          target_level: targetLevel,
          hours_per_week: Number(hoursPerWeek),
          deadline,
          purpose,
        }),
      });

      toast.success(`Generated roadmap: ${res.title}! +50 XP awarded ⚡`);
      setGeneratorOpen(false);
      loadRoadmaps();
      setActiveRoadmap(res);
    } catch (err: any) {
      toast.error(err.message || "Failed to generate roadmap");
    } finally {
      setLoading(false);
    }
  };

  const handleSelectPreset = (presetSkill: string) => {
    setSkill(presetSkill);
    if (presetSkill === "Python for Data Analysis") {
      setCurrentLevel("Intermediate");
      setTargetLevel("Internship Ready");
      setHoursPerWeek(6.0);
      setDeadline("6 Weeks");
      setPurpose("Master Pandas, SQL integration and build a capstone data project");
    }
  };

  const handleToggleModule = async (moduleId: number) => {
    if (!activeRoadmap) return;
    try {
      const res = await fetchApi(`/api/roadmaps/${activeRoadmap.id}/module/${moduleId}/toggle`, {
        method: "POST",
      });

      toast.success(res.message);

      // Update local state
      setActiveRoadmap((prev: any) => {
        if (!prev) return prev;
        const updatedMods = prev.modules.map((m: any) =>
          m.id === moduleId ? { ...m, completed: res.is_completed } : m
        );
        return {
          ...prev,
          completion_percentage: res.completion_percentage,
          modules: updatedMods,
        };
      });
    } catch (err: any) {
      toast.error("Failed to update module");
    }
  };

  const openEditModal = (mod: any) => {
    setEditingModule(mod);
    setEditTitle(mod.title);
    setEditMilestone(mod.milestone);
    setEditPractice(mod.practice_task);
    setEditResource(mod.recommended_resource);
    setEditDuration(mod.estimated_duration);
  };

  const handleSaveModuleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRoadmap || !editingModule) return;
    try {
      const res = await fetchApi(`/api/roadmaps/${activeRoadmap.id}/module/${editingModule.id}/edit`, {
        method: "POST",
        body: JSON.stringify({
          title: editTitle,
          milestone: editMilestone,
          practice_task: editPractice,
          recommended_resource: editResource,
          estimated_duration: editDuration,
        }),
      });

      toast.success("Module customized successfully!");
      setEditingModule(null);
      setActiveRoadmap({ ...activeRoadmap, modules: res.modules });
    } catch (err: any) {
      toast.error("Failed to edit module");
    }
  };

  return (
    <RouteGuard>
      <div className="min-h-screen bg-[#FAF9F6] text-[#18181B] selection:bg-[#A3E635] selection:text-[#18181B] pb-20">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        {/* Top Header Strip */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-[#18181B] tracking-tight flex items-center gap-2">
              <Compass className="w-7 h-7 text-[#8B5CF6]" />
              Editable AI Learning Path Generator
            </h1>
            <p className="font-body text-xs sm:text-sm text-[#18181B]/70 mt-0.5">
              Structured multi-module curriculums powered by Gemini with 1-click peer matching for each milestone
            </p>
          </div>

          <button
            onClick={() => setGeneratorOpen(!generatorOpen)}
            className="bento-btn-lime px-4 py-2.5 text-xs flex items-center gap-2 shrink-0"
          >
            <Sparkles className="w-4 h-4 fill-current" />
            {generatorOpen ? "Close Generator" : "Generate Custom Learning Path"}
          </button>
        </div>

        {/* Generator Form Drawer / Card */}
        {generatorOpen && (
          <div className="bg-white border-[2px] border-[#18181B] rounded-2xl shadow-[6px_6px_0px_#18181B] p-6 sm:p-8 animate-in slide-in-from-top-4 duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-[#18181B]/15 mb-6">
              <div>
                <h3 className="font-heading font-extrabold text-lg text-[#18181B]">
                  Design Structured Learning Path
                </h3>
                <p className="font-body text-xs text-[#18181B]/70">
                  Select a preset or customize parameters to generate your progressive curriculum
                </p>
              </div>
              <button
                onClick={() => setGeneratorOpen(false)}
                className="p-1 rounded-lg border border-[#18181B] hover:bg-[#FAF9F6]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 1-Click Presets Strip */}
            <div className="mb-6">
              <span className="font-heading font-bold text-xs uppercase text-[#18181B]/60 block mb-2">
                1-Click Recommended Presets:
              </span>
              <div className="flex flex-wrap gap-2">
                {[
                  "Python for Data Analysis",
                  "Modern Web Development",
                  "UI/UX Design Systems",
                  "Competitive DSA & Trees",
                ].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => handleSelectPreset(preset)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-heading font-bold border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] transition-all ${
                      skill === preset ? "bg-[#A3E635] text-[#18181B]" : "bg-[#FAF9F6] hover:bg-white text-[#18181B]"
                    }`}
                  >
                    ⚡ {preset}
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleGenerateRoadmap} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-heading font-bold text-xs text-[#18181B] mb-1">
                    Skill to Learn
                  </label>
                  <input
                    type="text"
                    required
                    value={skill}
                    onChange={(e) => setSkill(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border-[1.5px] border-[#18181B] text-xs font-body focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]"
                  />
                </div>

                <div>
                  <label className="block font-heading font-bold text-xs text-[#18181B] mb-1">
                    Current Knowledge Level
                  </label>
                  <select
                    value={currentLevel}
                    onChange={(e) => setCurrentLevel(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border-[1.5px] border-[#18181B] text-xs font-heading font-bold"
                  >
                    <option value="Beginner">Beginner (No prior experience)</option>
                    <option value="Intermediate">Intermediate (Know syntax, need depth)</option>
                    <option value="Advanced">Advanced (Ready for production optimization)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-heading font-bold text-xs text-[#18181B] mb-1">
                    Target Milestone Level
                  </label>
                  <select
                    value={targetLevel}
                    onChange={(e) => setTargetLevel(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border-[1.5px] border-[#18181B] text-xs font-heading font-bold"
                  >
                    <option value="Project Ready">Project Ready</option>
                    <option value="Internship Ready">Internship Ready</option>
                    <option value="Expert Mentor">Expert Mentor</option>
                  </select>
                </div>

                <div>
                  <label className="block font-heading font-bold text-xs text-[#18181B] mb-1">
                    Available Hours / Week
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={40}
                    value={hoursPerWeek}
                    onChange={(e) => setHoursPerWeek(parseFloat(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border-[1.5px] border-[#18181B] text-xs font-body"
                  />
                </div>

                <div>
                  <label className="block font-heading font-bold text-xs text-[#18181B] mb-1">
                    Target Deadline
                  </label>
                  <input
                    type="text"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    placeholder="e.g. 6 Weeks"
                    className="w-full px-3.5 py-2.5 rounded-xl border-[1.5px] border-[#18181B] text-xs font-body"
                  />
                </div>
              </div>

              <div>
                <label className="block font-heading font-bold text-xs text-[#18181B] mb-1">
                  Learning Purpose / Concrete Goal
                </label>
                <input
                  type="text"
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border-[1.5px] border-[#18181B] text-xs font-body"
                />
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setGeneratorOpen(false)}
                  className="bento-btn-white px-4 py-2 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="bento-btn-lime px-6 py-2 text-xs flex items-center gap-2"
                >
                  {loading ? "Generating Curriculum..." : "Generate 9-Module Roadmap ⚡"}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Active Roadmap Display */}
        {activeRoadmap ? (
          <div className="space-y-6">
            {/* Roadmap Header Summary Card */}
            <div className="bg-white border-[2px] border-[#18181B] rounded-2xl shadow-[6px_6px_0px_#18181B] p-6 sm:p-8">
              <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="px-3 py-1 rounded-full bg-[#8B5CF6] text-white border border-[#18181B] text-xs font-heading font-bold">
                      {activeRoadmap.skill_name}
                    </span>
                    <span className="px-3 py-1 rounded-full bg-[#FAF9F6] border border-[#18181B] text-xs font-heading font-bold text-[#18181B]">
                      {activeRoadmap.target_level}
                    </span>
                  </div>
                  <h2 className="font-heading font-extrabold text-2xl sm:text-3xl text-[#18181B]">
                    {activeRoadmap.title}
                  </h2>
                  <p className="font-body text-xs sm:text-sm text-[#18181B]/70 mt-1 max-w-2xl leading-relaxed">
                    Goal: {activeRoadmap.purpose} • {activeRoadmap.hours_per_week} hrs/week • Deadline: {activeRoadmap.deadline}
                  </p>
                </div>

                {/* Completion Progress Gauge & Share Button */}
                <div className="flex flex-col items-end gap-3 min-w-[220px]">
                  <div className="p-4 rounded-xl bg-[#FAF9F6] border-[1.5px] border-[#18181B] shadow-[2.5px_2.5px_0px_#18181B] w-full text-right">
                    <div className="font-heading font-bold text-xs uppercase text-[#18181B]/60 mb-0.5">
                      Curriculum Completed
                    </div>
                    <div className="font-mono font-extrabold text-3xl text-[#18181B]">
                      {activeRoadmap.completion_percentage}%
                    </div>
                    <div className="w-full h-2 rounded-full bg-[#18181B]/15 overflow-hidden border border-[#18181B] mt-2">
                      <div
                        className="h-full bg-[#A3E635] transition-all duration-300"
                        style={{ width: `${activeRoadmap.completion_percentage}%` }}
                      />
                    </div>
                  </div>
                  <button
                    onClick={handleShareRoadmap}
                    className="bento-btn-white px-3.5 py-1.5 text-xs font-heading font-bold flex items-center justify-center gap-1.5 w-full hover:translate-x-[-1px] hover:translate-y-[-1px] transition-all"
                  >
                    <Share2 className="w-3.5 h-3.5 text-[#8B5CF6]" />
                    Share Roadmap Progress
                  </button>
                </div>
              </div>
            </div>

            {/* Modules Timeline List */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-heading font-extrabold text-lg text-[#18181B]">
                  Roadmap Modules ({activeRoadmap.modules?.length || 0})
                </h3>
                <span className="text-xs font-mono font-bold text-[#8B5CF6]">
                  Check off module to award +50 XP
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {activeRoadmap.modules?.map((mod: any) => {
                  const isDone = mod.completed;
                  return (
                    <div
                      key={mod.id}
                      className={`bento-card p-5 transition-all ${
                        isDone ? "bg-[#FAF9F6]/80 border-[#18181B]" : "bg-white"
                      }`}
                    >
                      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-3 border-b border-[#18181B]/15">
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => handleToggleModule(mod.id)}
                            className="text-[#18181B] hover:scale-110 transition-transform shrink-0"
                            title={isDone ? "Mark as in-progress" : "Mark as completed (+50 XP)"}
                          >
                            {isDone ? (
                              <CheckCircle2 className="w-6 h-6 text-[#A3E635] fill-[#18181B]" />
                            ) : (
                              <Circle className="w-6 h-6 text-[#18181B]/40 hover:text-[#18181B]" />
                            )}
                          </button>

                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-mono font-bold text-xs text-[#8B5CF6]">
                                Module {mod.id}
                              </span>
                              <h4
                                className={`font-heading font-extrabold text-base text-[#18181B] ${
                                  isDone ? "line-through opacity-70" : ""
                                }`}
                              >
                                {mod.title}
                              </h4>
                            </div>
                            <div className="flex items-center gap-3 text-[11px] font-mono text-[#18181B]/60 mt-0.5">
                              <span className="flex items-center gap-1">
                                <Clock className="w-3 h-3" /> {mod.estimated_duration}
                              </span>
                              <span>•</span>
                              <span>+50 XP Milestone</span>
                            </div>
                          </div>
                        </div>

                        {/* Actions: Edit & Find Peer */}
                        <div className="flex items-center gap-2 w-full md:w-auto justify-end">
                          <button
                            onClick={() => openEditModal(mod)}
                            className="bento-btn-white px-3 py-1.5 text-xs flex items-center gap-1"
                          >
                            <Edit2 className="w-3 h-3" /> Edit
                          </button>

                          <Link
                            href={`/discover?search=${encodeURIComponent(mod.title.split(" ")[0])}`}
                            className="bento-btn-lime px-3.5 py-1.5 text-xs flex items-center gap-1"
                          >
                            <Users className="w-3.5 h-3.5" /> Find Peer →
                          </Link>
                        </div>
                      </div>

                      {/* Module Details Body */}
                      <div className="pt-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                        {/* Subtopics */}
                        <div>
                          <span className="font-heading font-bold text-[#18181B]/60 text-[10px] uppercase block mb-1">
                            Topics Covered:
                          </span>
                          <ul className="space-y-1">
                            {mod.topics?.map((topic: string, tidx: number) => (
                              <li key={tidx} className="font-body text-[#18181B] flex items-center gap-1.5">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#8B5CF6]" />
                                {topic}
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Milestone & Practice */}
                        <div>
                          <div className="mb-2">
                            <span className="font-heading font-bold text-[#18181B]/60 text-[10px] uppercase block">
                              Milestone:
                            </span>
                            <p className="font-body font-semibold text-[#18181B] mt-0.5">{mod.milestone}</p>
                          </div>
                          <div>
                            <span className="font-heading font-bold text-[#18181B]/60 text-[10px] uppercase block">
                              Practice Task:
                            </span>
                            <p className="font-body text-[#18181B]/80 mt-0.5">{mod.practice_task}</p>
                          </div>
                        </div>

                        {/* Recommended Resource */}
                        <div>
                          <span className="font-heading font-bold text-[#18181B]/60 text-[10px] uppercase block mb-1">
                            Recommended Resource:
                          </span>
                          <div className="p-2.5 rounded-xl bg-[#FAF9F6] border border-[#18181B]/20 font-body text-[#18181B]">
                            <BookOpen className="w-3.5 h-3.5 text-[#8B5CF6] inline mr-1" />
                            {mod.recommended_resource}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          <div className="bento-card-flat p-12 text-center bg-white">
            <Compass className="w-12 h-12 text-[#8B5CF6] mx-auto mb-3" />
            <h3 className="font-heading font-extrabold text-lg text-[#18181B]">No Learning Roadmaps Found</h3>
            <p className="font-body text-xs text-[#18181B]/70 mt-1 mb-4">
              Click the generator button to create your first structured multi-module curriculum.
            </p>
            <button
              onClick={() => setGeneratorOpen(true)}
              className="bento-btn-lime px-5 py-2.5 text-xs inline-flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4 fill-current" />
              Generate Roadmap Now
            </button>
          </div>
        )}
      </main>

      {/* Inline Module Edit Modal */}
      {editingModule && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#18181B]/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white border-[2px] border-[#18181B] rounded-2xl shadow-[6px_6px_0px_#18181B] max-w-md w-full p-6 animate-in zoom-in-95 duration-150">
            <h3 className="font-heading font-extrabold text-lg text-[#18181B] mb-3">
              Customize Module {editingModule.id}
            </h3>

            <form onSubmit={handleSaveModuleEdit} className="space-y-3.5">
              <div>
                <label className="block font-heading font-bold text-xs text-[#18181B] mb-1">Title</label>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#18181B] text-xs font-body"
                />
              </div>

              <div>
                <label className="block font-heading font-bold text-xs text-[#18181B] mb-1">Estimated Duration</label>
                <input
                  type="text"
                  required
                  value={editDuration}
                  onChange={(e) => setEditDuration(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#18181B] text-xs font-body"
                />
              </div>

              <div>
                <label className="block font-heading font-bold text-xs text-[#18181B] mb-1">Milestone</label>
                <input
                  type="text"
                  required
                  value={editMilestone}
                  onChange={(e) => setEditMilestone(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#18181B] text-xs font-body"
                />
              </div>

              <div>
                <label className="block font-heading font-bold text-xs text-[#18181B] mb-1">Practice Task</label>
                <textarea
                  rows={2}
                  required
                  value={editPractice}
                  onChange={(e) => setEditPractice(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-[#18181B] text-xs font-body"
                />
              </div>

              <div>
                <label className="block font-heading font-bold text-xs text-[#18181B] mb-1">Recommended Resource</label>
                <input
                  type="text"
                  required
                  value={editResource}
                  onChange={(e) => setEditResource(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#18181B] text-xs font-body"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingModule(null)}
                  className="bento-btn-white px-4 py-2 text-xs"
                >
                  Cancel
                </button>
                <button type="submit" className="bento-btn-lime px-5 py-2 text-xs">
                  Save Changes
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
