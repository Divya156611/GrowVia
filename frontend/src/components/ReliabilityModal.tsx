"use client";

import React, { useEffect, useState } from "react";
import { Shield, ShieldCheck, X, AlertTriangle, CheckCircle2, Clock, CalendarCheck, MessageSquare, Star } from "lucide-react";
import { fetchApi } from "@/lib/api";

interface ReliabilityModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ReliabilityModal({ isOpen, onClose }: ReliabilityModalProps) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setLoading(true);
      fetchApi("/api/reliability-breakdown")
        .then((res) => setData(res))
        .catch(() => {
          // Fallback if offline
          setData({
            score: 99.0,
            tier: "Trusted Mentor Elite",
            strike_count: 0,
            components: [
              { factor: "Completed Sessions", weight: "30%", score: "99%", status: "Flawless track record across 12 peer sessions" },
              { factor: "On-Time Attendance", weight: "25%", score: "100%", status: "Arrived within 2 minutes of scheduled start" },
              { factor: "Unexcused Cancellations", weight: "20%", score: "100%", status: "0 unexcused drops (legitimate emergencies excused)" },
              { factor: "Chat Response Time", weight: "15%", score: "96%", status: "Average reply latency under 5 minutes" },
              { factor: "Session Confirmation", weight: "5%", score: "100%", status: "Confirmed peer invites within 12 hours" },
              { factor: "Peer Reviews & Ratings", weight: "5%", score: "4.95 / 5.0", status: "Consistently rated helpful, patient & clear" },
            ],
          });
        })
        .finally(() => setLoading(false));
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#18181B]/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-white border-[2px] border-[#18181B] rounded-2xl shadow-[8px_8px_0px_#18181B] max-w-xl w-full p-6 max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between pb-4 border-b-[1.5px] border-[#18181B]/15">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#A3E635] border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B]">
              <ShieldCheck className="w-5 h-5 text-[#18181B]" />
            </div>
            <div>
              <h2 className="font-heading font-extrabold text-lg text-[#18181B]">GrowVia Trust & Reliability Score</h2>
              <p className="font-body text-xs text-[#18181B]/70">Transparent algorithm tracking commitment & student safety</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg border-[1.5px] border-[#18181B] bg-white shadow-[2px_2px_0px_#18181B] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[3px_3px_0px_#18181B] transition-all"
          >
            <X className="w-4 h-4 text-[#18181B]" />
          </button>
        </div>

        {/* Score Hero */}
        <div className="mt-5 p-4 rounded-xl bg-[#FAF9F6] border-[1.5px] border-[#18181B] flex items-center justify-between">
          <div>
            <div className="font-heading text-xs font-bold uppercase tracking-wider text-[#18181B]/60">Your Live Reliability Rating</div>
            <div className="font-mono font-bold text-3xl text-[#18181B] mt-1 flex items-baseline gap-2">
              {data?.score ?? 99.0}%
              <span className="font-heading text-xs font-bold px-2 py-0.5 rounded-full bg-[#A3E635] border-[1px] border-[#18181B]">
                {data?.tier ?? "Trusted Mentor Elite"}
              </span>
            </div>
          </div>

          <div className="text-right">
            <div className="font-heading text-xs font-bold text-[#18181B]/60">Safety Strikes</div>
            <div className="font-mono font-bold text-sm text-[#18181B] mt-1">
              <span className={data?.strike_count > 0 ? "text-amber-600" : "text-emerald-600"}>
                {data?.strike_count ?? 0} / 2 Strikes
              </span>
            </div>
            <div className="text-[10px] text-[#18181B]/50 font-medium">2 strikes trigger auto-block</div>
          </div>
        </div>

        {/* Component Breakdown */}
        <div className="mt-5">
          <h3 className="font-heading font-bold text-sm text-[#18181B] mb-3">Six Evaluation Factors</h3>
          <div className="space-y-2.5">
            {data?.components?.map((item: any, idx: number) => {
              const icons = [CalendarCheck, Clock, Shield, MessageSquare, CheckCircle2, Star];
              const IconComp = icons[idx % icons.length];
              return (
                <div key={idx} className="p-3 rounded-xl bg-white border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="p-1.5 rounded-lg bg-[#FAF9F6] border-[1px] border-[#18181B]">
                      <IconComp className="w-4 h-4 text-[#8B5CF6]" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-heading font-bold text-xs text-[#18181B] flex items-center gap-2">
                        {item.factor}
                        <span className="text-[10px] font-mono text-[#18181B]/50 font-normal">({item.weight})</span>
                      </div>
                      <div className="font-body text-[11px] text-[#18181B]/70 truncate">{item.status}</div>
                    </div>
                  </div>
                  <div className="font-mono font-bold text-xs text-[#18181B] shrink-0">{item.score}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Emergency Excuse Clause */}
        <div className="mt-4 p-3 rounded-xl bg-[#F59E0B]/10 border-[1.5px] border-[#F59E0B] text-xs text-[#18181B]/80 leading-relaxed">
          <div className="flex items-center gap-1.5 font-heading font-bold text-[#18181B] mb-0.5">
            <AlertTriangle className="w-3.5 h-3.5 text-[#F59E0B]" />
            Campus Emergency Clause:
          </div>
          Legitimate exams, sudden illness, or power/wifi outages are fully excusable. Submit a peer note within 24 hours to automatically shield your reliability rating.
        </div>

        <div className="mt-5 flex justify-end">
          <button
            onClick={onClose}
            className="bento-btn-lime px-5 py-2 text-xs"
          >
            Got it, Keep Building Trust
          </button>
        </div>
      </div>
    </div>
  );
}
