import React, { useState } from "react";
import { Sliders, Sparkles, TrendingUp, AlertCircle, ArrowRight } from "lucide-react";
import { WhatIfResponse } from "@/lib/types";

export const WhatIfSimulatorView: React.FC = () => {
  const [params, setParams] = useState({
    pages_viewed: 8,
    property_views: 5,
    repeat_visits: 2,
    time_on_listing_sec: 240,
    saved_properties: 2,
    emi_calc_uses: 3,
    loan_eligibility_checks: 1,
    document_uploads: 0,
    brochure_downloads: 1,
    site_visit_clicks: 1,
    email_clicks: 2,
    whatsapp_replies: 1,
    days_since_last_activity: 1
  });

  const [result, setResult] = useState<WhatIfResponse & { explanation?: string }>({
    score: 84.5,
    tier: "Hot",
    probability: 0.845,
    shap_drivers: [
      { feature: "EMI & Financing Calculations", impact: 19.5, direction: "positive", explanation: "3 EMI calculations show active affordability planning" },
      { feature: "Private Viewing Request", impact: 14.0, direction: "positive", explanation: "1 site-visit click indicates strong acquisition readiness" },
      { feature: "Shortlisted Residences", impact: 13.1, direction: "positive", explanation: "2 saved residences and 1 brochure download" },
      { feature: "Recency Decay", impact: -1.8, direction: "negative", explanation: "1 day since last recorded interaction" }
    ],
    recommendation: "Assign senior private advisor for immediate outreach within 15 minutes.",
    explanation: "Score driven by +19.5 pts from EMI & Financing Calculations, +14.0 pts from Private Viewing Request, -1.8 pts from Recency Decay."
  });

  const [isCalculating, setIsCalculating] = useState(false);

  const handleSliderChange = async (key: string, val: number) => {
    const updated = { ...params, [key]: val };
    setParams(updated);
    setIsCalculating(true);

    try {
      const res = await fetch("/api/v1/scores/score", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updated)
      });
      const data = await res.json();
      setResult(data);
    } catch (err) {
      console.error("Simulation error", err);
    } finally {
      setIsCalculating(false);
    }
  };

  const getTierColor = (tier: string) => {
    switch (tier) {
      case "Hot": return "text-emerald-400 border-emerald-500/30 bg-emerald-500/10";
      case "Warm": return "text-amber-400 border-amber-500/30 bg-amber-500/10";
      case "Cool": return "text-sky-400 border-sky-500/30 bg-sky-500/10";
      default: return "text-slate-400 border-slate-500/30 bg-slate-500/10";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <p className="text-[11px] uppercase tracking-[0.18em] text-[#c9a96e] font-medium">
          Calibrated Intent Engine
        </p>
        <h1 className="font-serif-luxury text-3xl font-semibold text-[#f3efe7] mt-1">
          Intent Simulator
        </h1>
        <p className="text-xs text-stone-400 mt-1">
          Adjust client touchpoints and recency to observe real-time score calibration and plain-English SHAP explanations.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Sliders */}
        <div className="lg:col-span-2 glass-panel rounded-2xl p-6 border border-white/10 space-y-5">
          <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">
            Behavioral Touchpoint Sliders
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* EMI Calculator */}
            <div className="p-3.5 rounded-xl bg-slate-900/60 border border-white/5 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300 font-medium">EMI Calculator Uses</span>
                <span className="font-bold text-indigo-400">{params.emi_calc_uses}</span>
              </div>
              <input
                type="range"
                min="0"
                max="10"
                value={params.emi_calc_uses}
                onChange={(e) => handleSliderChange("emi_calc_uses", parseInt(e.target.value))}
                className="w-full accent-indigo-500"
              />
            </div>

            {/* Site Visit Clicks */}
            <div className="p-3.5 rounded-xl bg-slate-900/60 border border-white/5 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300 font-medium">Site Visit Clicks</span>
                <span className="font-bold text-emerald-400">{params.site_visit_clicks}</span>
              </div>
              <input
                type="range"
                min="0"
                max="5"
                value={params.site_visit_clicks}
                onChange={(e) => handleSliderChange("site_visit_clicks", parseInt(e.target.value))}
                className="w-full accent-emerald-500"
              />
            </div>

            {/* Document Uploads */}
            <div className="p-3.5 rounded-xl bg-slate-900/60 border border-white/5 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300 font-medium">KYC / Income Document Uploads</span>
                <span className="font-bold text-cyan-400">{params.document_uploads}</span>
              </div>
              <input
                type="range"
                min="0"
                max="3"
                value={params.document_uploads}
                onChange={(e) => handleSliderChange("document_uploads", parseInt(e.target.value))}
                className="w-full accent-cyan-500"
              />
            </div>

            {/* Loan Eligibility Checks */}
            <div className="p-3.5 rounded-xl bg-slate-900/60 border border-white/5 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300 font-medium">Pre-Approved Loan Checks</span>
                <span className="font-bold text-indigo-400">{params.loan_eligibility_checks}</span>
              </div>
              <input
                type="range"
                min="0"
                max="4"
                value={params.loan_eligibility_checks}
                onChange={(e) => handleSliderChange("loan_eligibility_checks", parseInt(e.target.value))}
                className="w-full accent-indigo-500"
              />
            </div>

            {/* Property Listing Views */}
            <div className="p-3.5 rounded-xl bg-slate-900/60 border border-white/5 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300 font-medium">Property Inventory Views</span>
                <span className="font-bold text-slate-200">{params.property_views}</span>
              </div>
              <input
                type="range"
                min="0"
                max="25"
                value={params.property_views}
                onChange={(e) => handleSliderChange("property_views", parseInt(e.target.value))}
                className="w-full accent-indigo-500"
              />
            </div>

            {/* Days Inactive (Decay) */}
            <div className="p-3.5 rounded-xl bg-slate-900/60 border border-white/5 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300 font-medium">Days Inactive (Decay Penalty)</span>
                <span className="font-bold text-rose-400">{params.days_since_last_activity} days</span>
              </div>
              <input
                type="range"
                min="0"
                max="30"
                value={params.days_since_last_activity}
                onChange={(e) => handleSliderChange("days_since_last_activity", parseInt(e.target.value))}
                className="w-full accent-rose-500"
              />
            </div>
          </div>
        </div>

        {/* Right Col: Dynamic Score & SHAP Waterfall */}
        <div className="glass-panel rounded-2xl p-6 border border-white/10 flex flex-col justify-between space-y-6">
          <div>
            <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-4">
              Real-Time Model Inference
            </h3>

            {/* Score Badge */}
            <div className="p-5 rounded-2xl bg-slate-900/80 border border-white/10 text-center">
              <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${getTierColor(result.tier)}`}>
                {result.tier} Tier Lead
              </span>
              <div className="text-4xl font-black gradient-text my-2">
                {result.score} <span className="text-lg text-slate-500 font-normal">/ 100</span>
              </div>
              <p className="text-xs text-slate-400">
                Calibrated Conversion Probability: {(result.probability * 100).toFixed(1)}%
              </p>
            </div>

            {/* SHAP Breakdown */}
            <div className="mt-5 space-y-2.5">
              <p className="text-xs font-semibold text-slate-300">SHAP Attributions</p>
              {result.shap_drivers.map((d, idx) => (
                <div key={idx} className="p-2 rounded-lg bg-slate-900/50 border border-white/5 flex items-center justify-between text-xs">
                  <span className="text-slate-300 truncate max-w-[170px]">{d.feature}</span>
                  <span className={`font-semibold ${d.direction === "positive" ? "text-emerald-400" : "text-rose-400"}`}>
                    {Number(d.impact) > 0 ? `+${d.impact}` : d.impact} pts
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Next Best Action */}
          <div className="p-4 rounded-xl bg-[#c9a96e]/10 border border-[#c9a96e]/30 space-y-2">
            <span className="text-[11px] uppercase tracking-[0.16em] font-medium text-[#dfd0b2] block">
              What Changed &amp; Next-Best-Action
            </span>
            {result.explanation && (
              <p className="text-xs text-stone-200 leading-relaxed">{result.explanation}</p>
            )}
            <p className="text-xs text-stone-300 leading-relaxed border-t border-white/10 pt-2">
              {result.recommendation}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
