import React, { useState, useEffect } from "react";
import { Users, Flame, TrendingUp, Gauge, ChevronRight, Clock } from "lucide-react";
import { Lead, KPIStats } from "@/lib/types";

interface CommandCenterViewProps {
  stats: KPIStats;
  leads: Lead[];
  onSelectLead: (lead: Lead) => void;
  recentLiveEvent: any;
  onEventSimulated?: (data: any) => void;
}

export const CommandCenterView: React.FC<CommandCenterViewProps> = ({
  stats,
  leads,
  onSelectLead,
  recentLiveEvent,
  onEventSimulated,
}) => {
  const [autoStream, setAutoStream] = useState(false);
  const [tickSec, setTickSec] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setTickSec((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!autoStream) return;
    const id = setInterval(() => {
      fetch("/api/v1/events/simulate-one", { method: "POST" }).catch(() => {});
    }, 3500);
    return () => clearInterval(id);
  }, [autoStream]);

  const hotLeads = leads.filter((l) => l.current_tier === "Hot").slice(0, 6);
  const warmCount = leads.filter((l) => l.current_tier === "Warm").length;
  const coolCount = leads.filter((l) => l.current_tier === "Cool").length;
  const coldCount = leads.filter((l) => l.current_tier === "Cold").length;
  const total = leads.length || stats.total_leads || 1;

  const formatSla = (idx: number) => {
    const baseSeconds = 900 - ((idx * 137 + tickSec) % 840);
    const mins = Math.floor(baseSeconds / 60);
    const secs = baseSeconds % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  const funnelStages = [
    { label: "Total Inbound Mandates", count: total, pct: 100, color: "bg-[#c9a96e]" },
    { label: "Qualified (Score 50+)", count: hotLeads.length + warmCount + Math.round(coolCount * 0.2), pct: Math.round(((stats.hot_leads + stats.warm_leads) / total) * 100), color: "bg-[#dfd0b2]" },
    { label: "Private Viewing Scheduled", count: leads.filter((l) => l.pipeline_stage === "Visit_Scheduled").length, pct: Math.max(8, Math.round((leads.filter((l) => l.pipeline_stage === "Visit_Scheduled").length / total) * 100)), color: "bg-emerald-400" },
    { label: "Negotiation & Escrow", count: leads.filter((l) => l.pipeline_stage === "Negotiation").length, pct: Math.max(5, Math.round((leads.filter((l) => l.pipeline_stage === "Negotiation").length / total) * 100)), color: "bg-amber-300" },
    { label: "Closed Estates (Won)", count: stats.won_leads, pct: Math.max(3, Math.round((stats.won_leads / total) * 100)), color: "bg-emerald-500" },
  ];

  const scoreBuckets = [
    { label: "Hot (80–100)", count: stats.hot_leads, bar: "bg-emerald-400" },
    { label: "Warm (50–79)", count: stats.warm_leads, bar: "bg-[#c9a96e]" },
    { label: "Cool (25–49)", count: coolCount, bar: "bg-stone-400" },
    { label: "Cold (0–24)", count: coldCount, bar: "bg-stone-600" },
  ];

  return (
    <div className="space-y-6 animate-luxury-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#c9a96e] font-medium">
            Private Client Intelligence
          </p>
          <h1 className="font-serif-luxury text-3xl font-semibold text-[#f3efe7] mt-1">
            Executive Overview
          </h1>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setAutoStream((prev) => !prev)}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium border transition ${
              autoStream
                ? "bg-[#c9a96e]/20 text-[#dfd0b2] border-[#c9a96e]/50"
                : "bg-white/5 text-stone-300 border-white/10 hover:bg-white/10"
            }`}
          >
            {autoStream ? "Stop Live Stream" : "Auto Live Stream"}
          </button>
          <button
            onClick={async () => {
              try {
                const res = await fetch("/api/v1/events/simulate-one", { method: "POST" });
                if (res.ok) {
                  const data = await res.json();
                  onEventSimulated?.(data);
                }
              } catch {}
            }}
            className="luxury-gold-btn px-4 py-2 rounded-lg text-xs"
          >
            Simulate Client Event
          </button>
        </div>
      </div>

      {/* Live Activity Ticker */}
      <div className="p-4 rounded-xl glass-panel border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-2">
        <div>
          <span className="text-[10px] uppercase tracking-[0.18em] text-[#c9a96e] font-medium">
            Live Activity Feed
          </span>
          <p className="text-sm text-stone-200 mt-0.5">
            {recentLiveEvent ? (
              <span>
                <strong className="text-white">{recentLiveEvent.lead_name}</strong> completed{" "}
                <strong className="text-[#dfd0b2]">{recentLiveEvent.event_type.replace(/_/g, " ")}</strong> — score updated to{" "}
                <strong className="text-emerald-400">{recentLiveEvent.new_score}</strong> ({recentLiveEvent.new_tier})
              </span>
            ) : (
              "Awaiting next client interaction. Use Simulate Client Event or Auto Live Stream to observe real-time scoring."
            )}
          </p>
        </div>
      </div>

      {/* 4 Live KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="glass-card rounded-xl p-5 space-y-2.5">
          <div className="flex items-center justify-between text-stone-400">
            <span className="text-[11px] uppercase tracking-[0.16em]">Active Clients</span>
            <Users className="h-4 w-4 text-[#c9a96e]" />
          </div>
          <div className="text-3xl font-semibold text-white">{stats.total_leads}</div>
          <p className="text-xs text-stone-400">Verified mandates across India</p>
        </div>

        <div className="glass-card rounded-xl p-5 space-y-2.5">
          <div className="flex items-center justify-between text-stone-400">
            <span className="text-[11px] uppercase tracking-[0.16em]">Priority Buyers</span>
            <Flame className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-3xl font-semibold text-emerald-400">{stats.hot_leads}</span>
            <span className="text-xs text-stone-400">
              ({((stats.hot_leads / (stats.total_leads || 1)) * 100).toFixed(1)}%)
            </span>
          </div>
          <p className="text-xs text-stone-400">Calibrated intent score 80+</p>
        </div>

        <div className="glass-card rounded-xl p-5 space-y-2.5">
          <div className="flex items-center justify-between text-stone-400">
            <span className="text-[11px] uppercase tracking-[0.16em]">Conversion Rate</span>
            <TrendingUp className="h-4 w-4 text-[#dfd0b2]" />
          </div>
          <div className="text-3xl font-semibold text-[#f3efe7]">{stats.conversion_rate}%</div>
          <p className="text-xs text-stone-400">{stats.won_leads} closed mandates</p>
        </div>

        <div className="glass-card rounded-xl p-5 space-y-2.5">
          <div className="flex items-center justify-between text-stone-400">
            <span className="text-[11px] uppercase tracking-[0.16em]">Average Intent</span>
            <Gauge className="h-4 w-4 text-[#c9a96e]" />
          </div>
          <div className="flex items-baseline space-x-1.5">
            <span className="text-3xl font-semibold text-[#dfd0b2]">{stats.avg_score}</span>
            <span className="text-xs text-stone-500">/ 100</span>
          </div>
          <p className="text-xs text-stone-400">{stats.warm_leads} warm buyers in nurture</p>
        </div>
      </div>

      {/* Priority Radar + Funnel & Score Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Priority Radar */}
        <div className="lg:col-span-2 glass-panel rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] uppercase tracking-[0.18em] text-[#c9a96e]">
                Priority Radar
              </p>
              <h3 className="font-serif-luxury text-2xl font-semibold text-white">
                High-Intent Buyers Requiring Outreach
              </h3>
            </div>
            <span className="text-xs text-stone-400">{stats.hot_leads} Hot Clients</span>
          </div>

          <div className="space-y-2.5">
            {hotLeads.map((lead, idx) => (
              <div
                key={lead.id}
                onClick={() => onSelectLead(lead)}
                className="p-3.5 rounded-lg bg-black/35 hover:bg-[#c9a96e]/10 border border-white/10 hover:border-[#c9a96e]/40 transition cursor-pointer flex items-center justify-between"
              >
                <div className="flex items-center space-x-3.5">
                  <div className="h-10 w-10 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center font-semibold text-emerald-300 text-sm">
                    {lead.current_score}
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-medium text-sm text-[#f3efe7]">{lead.full_name}</span>
                      <span className="text-[10px] text-stone-500 font-mono">{lead.lead_code}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-xs text-stone-400 mt-0.5">
                      <span>{lead.city}</span>
                      <span>·</span>
                      <span className="text-[#dfd0b2]">₹{(lead.budget_max / 1e7).toFixed(1)} Cr</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <span className="flex items-center space-x-1 text-[11px] font-mono text-amber-300 bg-amber-500/10 border border-amber-500/25 px-2 py-0.5 rounded">
                    <Clock className="h-3 w-3" />
                    <span>SLA {formatSla(idx)}</span>
                  </span>
                  <ChevronRight className="h-4 w-4 text-stone-500" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Funnel & Score Distribution */}
        <div className="space-y-6">
          <div className="glass-panel rounded-xl p-6 space-y-4">
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#c9a96e]">
              Conversion Funnel
            </p>
            <div className="space-y-3 text-xs">
              {funnelStages.map((s) => (
                <div key={s.label}>
                  <div className="flex justify-between text-stone-300 mb-1">
                    <span>{s.label}</span>
                    <span className="font-medium text-white">{s.count} ({s.pct}%)</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                    <div className={`h-full ${s.color} rounded-full transition-all duration-500`} style={{ width: `${Math.min(100, s.pct)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-panel rounded-xl p-6 space-y-4">
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#c9a96e]">
              Score Distribution
            </p>
            <div className="space-y-2.5 text-xs">
              {scoreBuckets.map((b) => {
                const pct = Math.round((b.count / total) * 100);
                return (
                  <div key={b.label} className="space-y-1">
                    <div className="flex justify-between text-stone-300">
                      <span>{b.label}</span>
                      <span className="text-stone-400">{b.count} ({pct}%)</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <div className={`h-full ${b.bar} rounded-full`} style={{ width: `${Math.max(4, pct)}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
