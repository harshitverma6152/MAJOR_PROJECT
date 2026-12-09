import React, { useState, useMemo } from "react";
import { Search, ChevronRight } from "lucide-react";
import { Lead } from "@/lib/types";

interface LeadsCRMViewProps {
  leads: Lead[];
  onSelectLead: (lead: Lead) => void;
  signedInUserId?: string;
}

const IntentRing: React.FC<{ score: number; tier: string }> = ({ score, tier }) => {
  const radius = 16;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(100, Math.max(0, score)) / 100) * circumference;
  const stroke =
    tier === "Hot" ? "#34d399" : tier === "Warm" ? "#c9a96e" : tier === "Cool" ? "#94a3b8" : "#57534e";

  return (
    <div className="relative h-10 w-10 flex items-center justify-center shrink-0">
      <svg className="h-10 w-10 -rotate-90" viewBox="0 0 40 40">
        <circle cx="20" cy="20" r={radius} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="3" />
        <circle
          cx="20"
          cy="20"
          r={radius}
          fill="none"
          stroke={stroke}
          strokeWidth="3"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      <span className="absolute text-[10px] font-semibold text-[#f3efe7]">{Math.round(score)}</span>
    </div>
  );
};

export const LeadsCRMView: React.FC<LeadsCRMViewProps> = ({ leads, onSelectLead, signedInUserId }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTier, setSelectedTier] = useState("all");
  const [selectedCity, setSelectedCity] = useState("all");
  const [selectedSource, setSelectedSource] = useState("all");
  const [sortBy, setSortBy] = useState("score_desc");

  const cities = useMemo(
    () => Array.from(new Set(leads.map((l) => l.city.split(",").pop()?.trim() || l.city))).sort(),
    [leads]
  );
  const sources = useMemo(
    () => Array.from(new Set(leads.map((l) => l.source_channel))).sort(),
    [leads]
  );

  const filteredLeads = useMemo(() => {
    const list = leads.filter((l) => {
      const q = searchTerm.toLowerCase();
      const matchesSearch =
        !q ||
        l.full_name.toLowerCase().includes(q) ||
        l.city.toLowerCase().includes(q) ||
        l.lead_code.toLowerCase().includes(q);
      const matchesTier = selectedTier === "all" || l.current_tier === selectedTier;
      const matchesCity = selectedCity === "all" || l.city.includes(selectedCity);
      const matchesSource = selectedSource === "all" || l.source_channel === selectedSource;
      return matchesSearch && matchesTier && matchesCity && matchesSource;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "score_asc") return a.current_score - b.current_score;
      if (sortBy === "budget_desc") return (b.budget_max || 0) - (a.budget_max || 0);
      if (sortBy === "name_asc") return a.full_name.localeCompare(b.full_name);
      return b.current_score - a.current_score;
    });
  }, [leads, searchTerm, selectedTier, selectedCity, selectedSource, sortBy]);

  const getTierBadge = (tier: string) => {
    switch (tier) {
      case "Hot":
        return "text-emerald-300 bg-emerald-500/10 border-emerald-500/30";
      case "Warm":
        return "text-[#dfd0b2] bg-[#c9a96e]/15 border-[#c9a96e]/35";
      case "Cool":
        return "text-stone-300 bg-stone-500/15 border-stone-500/30";
      default:
        return "text-stone-400 bg-stone-800/60 border-white/10";
    }
  };

  const getNba = (tier: string) => {
    if (tier === "Hot") return "Schedule private viewing (15m SLA)";
    if (tier === "Warm") return "Share bespoke residence dossier";
    if (tier === "Cool") return "Weekly market digest";
    return "Passive newsletter";
  };

  return (
    <div className="space-y-6 animate-luxury-in">
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#c9a96e] font-medium">
            Private Client Office
          </p>
          <h1 className="font-serif-luxury text-3xl font-semibold text-[#f3efe7] mt-1">
            Client Directory
          </h1>
          <p className="text-xs text-stone-400 mt-1">
            Showing {filteredLeads.length} of {leads.length} private client mandates.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-stone-400" />
            <input
              type="text"
              placeholder="Search name, locality, code..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-black/40 border border-white/10 rounded-lg pl-8 pr-3 py-2 text-xs text-white placeholder-stone-500 focus:outline-none focus:border-[#c9a96e]/50 w-52"
            />
          </div>

          <select
            value={selectedTier}
            onChange={(e) => setSelectedTier(e.target.value)}
            className="bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-xs text-stone-200 focus:outline-none focus:border-[#c9a96e]/50"
          >
            <option value="all">All Tiers</option>
            <option value="Hot">Hot (80–100)</option>
            <option value="Warm">Warm (50–79)</option>
            <option value="Cool">Cool (25–49)</option>
            <option value="Cold">Cold (0–24)</option>
          </select>

          <select
            value={selectedCity}
            onChange={(e) => setSelectedCity(e.target.value)}
            className="bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-xs text-stone-200 focus:outline-none focus:border-[#c9a96e]/50"
          >
            <option value="all">All Cities</option>
            {cities.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          <select
            value={selectedSource}
            onChange={(e) => setSelectedSource(e.target.value)}
            className="bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-xs text-stone-200 focus:outline-none focus:border-[#c9a96e]/50"
          >
            <option value="all">All Sources</option>
            {sources.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-xs text-stone-200 focus:outline-none focus:border-[#c9a96e]/50"
          >
            <option value="score_desc">Sort: Intent High–Low</option>
            <option value="score_asc">Sort: Intent Low–High</option>
            <option value="budget_desc">Sort: Budget High–Low</option>
            <option value="name_asc">Sort: Name A–Z</option>
          </select>

          <button
            onClick={() => {
              const headers = ["lead_code", "full_name", "city", "vertical", "current_score", "current_tier", "pipeline_stage"];
              const rows = filteredLeads.map((l) =>
                [l.lead_code, l.full_name, l.city, l.vertical, l.current_score, l.current_tier, l.pipeline_stage]
                  .map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`)
                  .join(",")
              );
              const blob = new Blob([[headers.join(","), ...rows].join("\n")], { type: "text/csv;charset=utf-8;" });
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = "aurelia-leads.csv";
              a.click();
              URL.revokeObjectURL(url);
            }}
            className="px-3.5 py-2 rounded-lg text-xs font-medium bg-white/5 hover:bg-[#c9a96e]/15 text-[#dfd0b2] border border-white/10 hover:border-[#c9a96e]/40 transition"
          >
            Export CSV
          </button>
        </div>
      </div>

      <div className="glass-panel rounded-xl overflow-hidden border border-white/10">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-black/50 text-stone-400 uppercase tracking-wider text-[10px] border-b border-white/10">
              <tr>
                <th className="py-3.5 px-4">Intent</th>
                <th className="py-3.5 px-4">Client</th>
                <th className="py-3.5 px-4">Preferred Locality</th>
                <th className="py-3.5 px-4">Budget</th>
                <th className="py-3.5 px-4">Tier</th>
                <th className="py-3.5 px-4">Next-Best-Action</th>
                <th className="py-3.5 px-4">Stage</th>
                <th className="py-3.5 px-4"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredLeads.slice(0, 60).map((lead) => (
                <tr
                  key={lead.id}
                  onClick={() => onSelectLead(lead)}
                  className="hover:bg-white/[0.04] transition cursor-pointer"
                >
                  <td className="py-3 px-4">
                    <IntentRing score={lead.current_score} tier={lead.current_tier} />
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center space-x-2">
                      <span className="font-medium text-[#f3efe7]">{lead.full_name}</span>
                      {signedInUserId && lead.id === signedInUserId && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-[#c9a96e]/20 text-[#dfd0b2] border border-[#c9a96e]/40">
                          You
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] text-stone-500 font-mono">{lead.lead_code} · {lead.source_channel}</div>
                  </td>
                  <td className="py-3 px-4 text-stone-300">{lead.city}</td>
                  <td className="py-3 px-4 font-medium text-[#dfd0b2]">
                    ₹{(lead.budget_max / 1e7).toFixed(1)} Cr
                  </td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-0.5 rounded border text-[11px] font-medium ${getTierBadge(lead.current_tier)}`}>
                      {lead.current_tier}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-stone-300">{getNba(lead.current_tier)}</td>
                  <td className="py-3 px-4 text-stone-400">{lead.pipeline_stage.replace("_", " ")}</td>
                  <td className="py-3 px-4 text-right">
                    <ChevronRight className="h-4 w-4 text-stone-500 inline" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
