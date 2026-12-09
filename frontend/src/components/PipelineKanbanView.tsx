import React, { useState, useEffect } from "react";
import { GitPullRequest, Clock } from "lucide-react";
import { Lead } from "@/lib/types";

interface PipelineKanbanViewProps {
  leads: Lead[];
  onSelectLead: (lead: Lead) => void;
  onLeadStageChanged?: (updated: Lead) => void;
}

export const PipelineKanbanView: React.FC<PipelineKanbanViewProps> = ({
  leads,
  onSelectLead,
}) => {
  const [channels, setChannels] = useState<any[]>([]);
  const [queue, setQueue] = useState<any[]>([]);
  const [unmetDemand, setUnmetDemand] = useState<any[]>([]);

  useEffect(() => {
    Promise.all([
      fetch("/api/v1/analytics/channel-roi").then((r) => (r.ok ? r.json() : [])),
      fetch("/api/v1/leads/queue/priority?limit=12").then((r) => (r.ok ? r.json() : [])),
      fetch("/api/v1/analytics/unmet-demand").then((r) => (r.ok ? r.json() : [])),
    ])
      .then(([ch, q, ud]) => {
        setChannels(ch);
        setQueue(q);
        setUnmetDemand(ud);
      })
      .catch(() => {});
  }, [leads.length]);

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
              Acquisition
            </h1>
          </div>
          <p className="text-xs text-stone-400 mt-1">
            Source ROI attribution, prioritised follow-up queue, and unmet city demand.
          </p>
        </div>
        <div className="px-3.5 py-1.5 rounded-lg glass-panel text-xs text-[#dfd0b2] border border-white/10">
          {leads.length} Active Mandates
        </div>
      </div>

      {/* Source Performance, Prioritised Follow-Up Queue & Unmet Demand */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="glass-panel rounded-xl p-5 border border-white/10 space-y-3.5">
          <span className="text-[11px] uppercase tracking-[0.16em] text-[#c9a96e] block">
            Source Performance &amp; Campaign ROI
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
            Prioritised Follow-Up Queue
          </span>
          <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
            {queue.map((item) => {
              const matched = leads.find((l) => l.id === item.id);
              return (
                <button
                  key={item.id}
                  onClick={() => matched && onSelectLead(matched)}
                  className="w-full text-left p-2.5 rounded-lg bg-black/35 hover:bg-black/55 border border-white/10 hover:border-[#c9a96e]/40 flex items-center justify-between text-xs transition"
                >
                  <div>
                    <p className="font-medium text-[#f3efe7]">
                      {item.full_name}{" "}
                      <span className="text-stone-500 font-mono text-[10px]">{item.lead_code}</span>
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
                </button>
              );
            })}
          </div>
        </div>

        <div className="glass-panel rounded-xl p-5 border border-white/10 space-y-3">
          <span className="text-[11px] uppercase tracking-[0.16em] text-[#c9a96e] block">
            Unmet Demand (Cities With No Inventory)
          </span>
          <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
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
    </div>
  );
};
