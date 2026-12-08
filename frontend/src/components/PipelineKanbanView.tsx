import React, { useState, useEffect } from "react";
import { GitPullRequest, MapPin, Clock } from "lucide-react";
import { Lead } from "@/lib/types";

interface PipelineKanbanViewProps {
  leads: Lead[];
  onSelectLead: (lead: Lead) => void;
  onLeadStageChanged?: (updated: Lead) => void;
}

const STAGES = [
  { id: "New", label: "New Inquiry", accent: "border-stone-500/30 text-stone-300" },
  { id: "Contacted", label: "Contacted", accent: "border-sky-400/35 text-sky-300" },
  { id: "Qualified", label: "Qualified", accent: "border-amber-400/35 text-[#dfd0b2]" },
  { id: "Visit_Scheduled", label: "Private Viewing", accent: "border-emerald-400/40 text-emerald-300" },
  { id: "Negotiation", label: "Negotiation", accent: "border-purple-400/35 text-purple-300" },
  { id: "Won", label: "Closed", accent: "border-[#c9a96e]/50 text-[#dfd0b2]" },
];

export const PipelineKanbanView: React.FC<PipelineKanbanViewProps> = ({
  leads,
  onSelectLead,
  onLeadStageChanged,
}) => {
  const [channels, setChannels] = useState<any[]>([]);
  const [queue, setQueue] = useState<any[]>([]);
  const [unmetDemand, setUnmetDemand] = useState<any[]>([]);
  const [subTab, setSubTab] = useState<"pipeline" | "experiments">("pipeline");

  useEffect(() => {
    Promise.all([
      fetch("/api/v1/analytics/channel-roi").then((r) => (r.ok ? r.json() : [])),
      fetch("/api/v1/leads/queue/priority?limit=6").then((r) => (r.ok ? r.json() : [])),
      fetch("/api/v1/analytics/unmet-demand").then((r) => (r.ok ? r.json() : [])),
    ])
      .then(([ch, q, ud]) => {
        setChannels(ch);
        setQueue(q);
        setUnmetDemand(ud);
      })
      .catch(() => {});
  }, [leads.length]);

  const handleStageChange = async (lead: Lead, newStage: string) => {
    try {
      const res = await fetch(`/api/v1/leads/${lead.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pipeline_stage: newStage }),
      });
      if (res.ok) {
        const updated = await res.json();
        onLeadStageChanged?.(updated);
      }
    } catch (e) {
      console.error("Failed to update stage", e);
    }
  };

  return (
    <div className="space-y-6 animate-luxury-in">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#c9a96e] font-medium">
            Channel Attribution &amp; Follow-Up
          </p>
          <div className="flex items-center space-x-2 mt-1">
            <GitPullRequest className="h-5 w-5 text-[#c9a96e]" />
            <h1 className="font-serif-luxury text-3xl font-semibold text-[#f3efe7]">
              Acquisition Pipeline
            </h1>
          </div>
          <p className="text-xs text-stone-400 mt-1">
            Source ROI attribution, prioritised follow-up queue, and persistent mandate stage tracking.
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setSubTab("pipeline")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium border transition ${
              subTab === "pipeline"
                ? "bg-[#c9a96e]/20 text-[#dfd0b2] border-[#c9a96e]/40"
                : "bg-white/5 text-stone-400 border-white/10 hover:text-white"
            }`}
          >
            Pipeline &amp; Queue
          </button>
          <button
            onClick={() => setSubTab("experiments")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium border transition ${
              subTab === "experiments"
                ? "bg-[#c9a96e]/20 text-[#dfd0b2] border-[#c9a96e]/40"
                : "bg-white/5 text-stone-400 border-white/10 hover:text-white"
            }`}
          >
            Experiments (A/B)
          </button>
          <div className="px-3.5 py-1.5 rounded-lg glass-panel text-xs text-[#dfd0b2] border border-white/10">
            {leads.length} Mandates
          </div>
        </div>
      </div>

      {subTab === "experiments" && (
        <div className="glass-panel rounded-xl p-6 border border-white/10 space-y-5">
          <div>
            <span className="text-[11px] uppercase tracking-[0.16em] text-[#c9a96e]">
              Controlled Follow-Up Experiment
            </span>
            <h3 className="font-serif-luxury text-2xl font-semibold text-white mt-1">
              ZYRA Concierge Follow-Up vs. Manual Advisor Follow-Up
            </h3>
            <p className="text-xs text-stone-400 mt-1">
              Randomised 400-client split comparing instant ZYRA engagement against standard manual outreach.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-black/35 border border-white/10 space-y-1">
              <span className="text-stone-400">Control: Manual Follow-Up (n = 200)</span>
              <p className="text-2xl font-semibold text-stone-200">11.5%</p>
              <p className="text-stone-400">23 site visits / conversions</p>
            </div>
            <div className="p-4 rounded-xl bg-[#c9a96e]/10 border border-[#c9a96e]/35 space-y-1">
              <span className="text-[#dfd0b2]">Treatment: ZYRA Follow-Up (n = 200)</span>
              <p className="text-2xl font-semibold text-emerald-300">20.5%</p>
              <p className="text-stone-300">41 site visits / conversions</p>
            </div>
            <div className="p-4 rounded-xl bg-black/35 border border-white/10 space-y-1">
              <span className="text-stone-400">Statistical Significance</span>
              <p className="text-2xl font-semibold text-[#dfd0b2]">+78.3% Uplift</p>
              <p className="text-emerald-300">Chi-square p = 0.014 (Significant)</p>
            </div>
          </div>

          <p className="text-xs text-stone-300 bg-white/[0.03] border border-white/10 rounded-lg p-3.5">
            Conclusion: Instant ZYRA engagement on Warm and Hot inquiries increases scheduled private viewings by 9.0 percentage points (p &lt; 0.05) while cutting first-response delay under 1 minute.
          </p>
        </div>
      )}

      {subTab === "pipeline" && (
        <>

      {/* Source Performance, Prioritised Follow-Up Queue & Unmet Demand */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="glass-panel rounded-xl p-5 border border-white/10 space-y-3.5">
          <span className="text-[11px] uppercase tracking-[0.16em] text-[#c9a96e] block">
            Source Performance &amp; Campaign ROI (Referral Highest · Social Lowest)
          </span>
          <div className="space-y-2.5 text-xs">
            {[...channels]
              .sort((a, b) => b.conversion_rate - a.conversion_rate)
              .map((ch) => (
                <div key={ch.channel} className="space-y-1">
                  <div className="flex justify-between text-stone-200">
                    <span>{ch.channel}</span>
                    <span className="text-[#dfd0b2] font-medium">
                      {ch.conversion_rate}% conv · ROI {ch.roi}
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full bg-[#c9a96e] rounded-full"
                      style={{ width: `${Math.min(100, ch.conversion_rate * 4)}%` }}
                    />
                  </div>
                </div>
              ))}
          </div>
        </div>

        <div className="glass-panel rounded-xl p-5 border border-white/10 space-y-3">
          <span className="text-[11px] uppercase tracking-[0.16em] text-[#c9a96e] block">
            Prioritised Follow-Up Queue (0.6 Score + 0.2 Recency + 0.2 Value)
          </span>
          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {queue.map((item) => (
              <div
                key={item.id}
                className="p-2.5 rounded-lg bg-black/35 border border-white/10 flex items-center justify-between text-xs"
              >
                <div>
                  <p className="font-medium text-[#f3efe7]">
                    {item.full_name} <span className="text-stone-500 font-mono text-[10px]">{item.lead_code}</span>
                  </p>
                  <p className="text-[11px] text-stone-400">{item.next_best_action}</p>
                </div>
                <div className="text-right shrink-0 space-y-0.5">
                  <span className="text-[#dfd0b2] font-semibold block">Priority {item.priority}</span>
                  <span className="text-[10px] text-amber-300 flex items-center justify-end">
                    <Clock className="h-2.5 w-2.5 mr-1" />
                    SLA {item.sla_minutes}m
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-panel rounded-xl p-5 border border-white/10 space-y-3">
          <span className="text-[11px] uppercase tracking-[0.16em] text-[#c9a96e] block">
            Unmet Demand (Cities With No Inventory)
          </span>
          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {unmetDemand.length === 0 ? (
              <p className="text-xs text-stone-500">No unmet city requests logged yet.</p>
            ) : (
              unmetDemand.map((u) => (
                <div
                  key={u.city}
                  className="p-2.5 rounded-lg bg-black/35 border border-white/10 flex items-center justify-between text-xs"
                >
                  <span className="font-medium text-[#f3efe7]">{u.city}</span>
                  <span className="text-[#dfd0b2]">
                    {u.requests} requests · <span className="text-stone-400">no residence</span>
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Kanban Stages */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6 gap-4">
        {STAGES.map((stage) => {
          const stageLeads = leads
            .filter((l) => l.pipeline_stage === stage.id)
            .slice(0, 12);
          return (
            <div
              key={stage.id}
              className="glass-panel rounded-xl p-3.5 border border-white/10 flex flex-col space-y-3 min-h-[380px]"
            >
              <div className={`flex items-center justify-between pb-2.5 border-b ${stage.accent}`}>
                <span className="text-xs font-semibold uppercase tracking-wider">
                  {stage.label}
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-white/10 text-white">
                  {leads.filter((l) => l.pipeline_stage === stage.id).length}
                </span>
              </div>

              <div className="space-y-2.5 overflow-y-auto max-h-[460px] pr-1">
                {stageLeads.length === 0 ? (
                  <p className="text-[11px] text-stone-500 italic py-6 text-center">
                    No clients in this stage
                  </p>
                ) : (
                  stageLeads.map((lead) => (
                    <div
                      key={lead.id}
                      className="p-3 rounded-lg bg-black/35 border border-white/10 hover:border-[#c9a96e]/45 transition space-y-2"
                    >
                      <button
                        onClick={() => onSelectLead(lead)}
                        className="w-full text-left space-y-1"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-white truncate">
                            {lead.full_name}
                          </span>
                          <span
                            className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                              lead.current_tier === "Hot"
                                ? "bg-emerald-500/20 text-emerald-300"
                                : lead.current_tier === "Warm"
                                ? "bg-amber-500/20 text-amber-300"
                                : "bg-stone-700/60 text-stone-300"
                            }`}
                          >
                            {lead.current_score}
                          </span>
                        </div>
                        <div className="flex items-center text-[10px] text-stone-400 truncate">
                          <MapPin className="h-2.5 w-2.5 mr-1 text-[#c9a96e]" />
                          {lead.city}
                        </div>
                      </button>

                      <select
                        value={lead.pipeline_stage}
                        onChange={(e) => handleStageChange(lead, e.target.value)}
                        className="w-full bg-black/50 border border-white/10 rounded px-2 py-1 text-[10px] text-stone-300 outline-none focus:border-[#c9a96e]/50"
                      >
                        {STAGES.map((s) => (
                          <option key={s.id} value={s.id}>
                            Move to: {s.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
        </>
      )}
    </div>
  );
};
