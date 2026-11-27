"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ShieldCheck, CheckCircle2, Share2, Award, Calendar, School, ArrowLeft, ExternalLink } from "lucide-react";
import { fetchApi } from "@/lib/api";

export default function VerifyCertificatePage() {
  const params = useParams();
  const certCode = params.code as string;

  const [certData, setCertData] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchApi(`/api/verify/${certCode}`)
      .then((res) => setCertData(res))
      .catch((err) => {
        setError(err.message || "Certificate record not found");
      })
      .finally(() => setLoading(false));
  }, [certCode]);

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#18181B] selection:bg-[#A3E635] selection:text-[#18181B] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 font-heading font-bold text-xs text-[#18181B]/70 hover:text-[#18181B]"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
          </Link>
          <div className="font-heading font-extrabold text-xs text-[#18181B] flex items-center gap-1">
            GrowVia <span className="text-[#8B5CF6]">⚡</span> Trust Registry
          </div>
        </div>

        {loading ? (
          <div className="p-16 text-center font-heading font-bold text-xs">
            Verifying cryptographic credential on GrowVia Trust Registry...
          </div>
        ) : error ? (
          <div className="bg-white border-[2px] border-[#18181B] rounded-2xl shadow-[6px_6px_0px_#18181B] p-8 text-center space-y-3">
            <div className="w-12 h-12 rounded-xl bg-red-100 text-red-600 border border-[#18181B] flex items-center justify-center mx-auto text-xl">
              ⚠️
            </div>
            <h2 className="font-heading font-extrabold text-lg text-[#18181B]">Invalid Certificate Code</h2>
            <p className="font-body text-xs text-[#18181B]/70">
              The verification code <strong>{certCode}</strong> was not found in our public credential registry.
            </p>
          </div>
        ) : (
          <div className="bg-white border-[2.5px] border-[#18181B] rounded-3xl shadow-[8px_8px_0px_#18181B] p-8 sm:p-12 relative overflow-hidden">
            {/* Top Verified Watermark Ribbon */}
            <div className="flex items-center justify-between pb-6 border-b-[2px] border-[#18181B]/15">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-[#A3E635] border-[2px] border-[#18181B] shadow-[2.5px_2.5px_0px_#18181B] flex items-center justify-center font-black text-2xl">
                  ⚡
                </div>
                <div>
                  <h3 className="font-heading font-black text-sm tracking-wide uppercase text-[#18181B]">
                    GrowVia Certified Credential
                  </h3>
                  <p className="font-mono text-xs text-[#8B5CF6] font-bold">
                    ID: {certData.cert_code}
                  </p>
                </div>
              </div>

              <span className="px-3 py-1 rounded-full bg-[#A3E635] border-[1.5px] border-[#18181B] font-heading font-bold text-xs text-[#18181B] shadow-[1.5px_1.5px_0px_#18181B] flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-800" />
                Officially Verified
              </span>
            </div>

            {/* Certificate Body */}
            <div className="py-8 text-center space-y-5">
              <span className="font-heading font-bold text-xs uppercase tracking-widest text-[#18181B]/60">
                This certifies that
              </span>

              <h1 className="font-heading font-black text-3xl sm:text-4xl text-[#18181B] tracking-tight">
                {certData.student_name}
              </h1>

              <p className="font-body text-xs sm:text-sm text-[#18181B]/80 max-w-lg mx-auto leading-relaxed">
                has successfully demonstrated peer mastery and completed the verified academic specialization in
              </p>

              <div className="inline-block p-4 rounded-2xl bg-[#FAF9F6] border-[2px] border-[#18181B] shadow-[4px_4px_0px_#18181B]">
                <h2 className="font-heading font-black text-lg sm:text-xl text-[#18181B]">
                  {certData.skill_name}
                </h2>
                <div className="font-mono text-xs font-bold text-[#8B5CF6] mt-1">
                  Grade / Status: {certData.grade_or_status}
                </div>
              </div>

              <div className="pt-4 grid grid-cols-2 gap-4 text-left max-w-md mx-auto">
                <div className="p-3 rounded-xl bg-[#FAF9F6] border border-[#18181B]/20 text-xs">
                  <span className="font-heading font-bold text-[#18181B]/60 text-[10px] uppercase block">
                    Campus Institution
                  </span>
                  <span className="font-heading font-bold text-[#18181B] mt-0.5 block">
                    {certData.college_name}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-[#FAF9F6] border border-[#18181B]/20 text-xs">
                  <span className="font-heading font-bold text-[#18181B]/60 text-[10px] uppercase block">
                    Date of Issue
                  </span>
                  <span className="font-heading font-bold text-[#18181B] mt-0.5 block">
                    {certData.issued_at}
                  </span>
                </div>
              </div>
            </div>

            {/* Footer with LinkedIn Link */}
            <div className="pt-6 border-t-[2px] border-[#18181B]/15 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-[11px] font-mono text-[#18181B]/60">
                Issued by: GrowVia Peer Academic Credentialing Authority ⚡
              </div>

              <a
                href={`https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&name=${encodeURIComponent(
                  certData.title
                )}&organizationName=GrowVia&issueYear=2026&certId=${certData.cert_code}`}
                target="_blank"
                rel="noopener noreferrer"
                className="bento-btn-lime px-4 py-2 text-xs flex items-center gap-1.5"
              >
                <Share2 className="w-3.5 h-3.5" />
                Add Credential to LinkedIn
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
