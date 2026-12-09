import React, { useState, useEffect } from "react";
import { Users, Flame, TrendingUp, Gauge, ChevronRight, Clock, Calendar, CheckCircle2 } from "lucide-react";
import { Lead, KPIStats } from "@/lib/types";

interface CommandCenterViewProps {
  stats: KPIStats;
  leads: Lead[];
  onSelectLead: (lead: Lead) => void;
  recentLiveEvent: any;
  onLeadCreated?: (lead: Lead) => void;
}

export const CommandCenterView: React.FC<CommandCenterViewProps> = ({
  stats,
  leads,
  onSelectLead,
  recentLiveEvent,
  onLeadCreated,
}) => {
  const [tickSec, setTickSec] = useState(0);

  // Client Intake & Intent Scoring Form state
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("Malabar Hill, Mumbai");
  const [segment, setSegment] = useState("Luxury Residential");
  const [sourceChannel, setSourceChannel] = useState("Website");
  const [website, setWebsite] = useState("https://aureliaestates.ai");
  const [viewsCount, setViewsCount] = useState(6);
  const [budgetCr, setBudgetCr] = useState(18.5);
  const [budgetReadiness, setBudgetReadiness] = useState<"ready" | "in_progress" | "exploring">("ready");
  const [purchaseTimeframe, setPurchaseTimeframe] = useState<"immediate" | "1_3_months" | "3_6_months" | "6_plus">("immediate");
  const [emailEngagement, setEmailEngagement] = useState(15);
  const [emiActivity, setEmiActivity] = useState(20);
  const [callResponse, setCallResponse] = useState(15);
  const [engagementView, setEngagementView] = useState(15);
  const [extraPoints, setExtraPoints] = useState(15);
  const [meetingDate, setMeetingDate] = useState("Saturday, 11:30 AM IST");
  const [submitting, setSubmitting] = useState(false);
  const [submittedOutcome, setSubmittedOutcome] = useState<{
    name: string;
    score: number;
    tier: "Hot" | "Warm" | "Cold";
    action: string;
    meeting?: string;
  } | null>(null);

  useEffect(() => {
    const timer = setInterval(() => setTickSec((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  // Exact 60 = Cold, 70 = Warm, 80+ = Hot (Arrange Call & Appoint Meeting)
  const readinessPts = budgetReadiness === "ready" ? 10 : budgetReadiness === "in_progress" ? 5 : 0;
  const timeframePts = purchaseTimeframe === "immediate" ? 10 : purchaseTimeframe === "1_3_months" ? 6 : purchaseTimeframe === "3_6_months" ? 3 : 0;
  const rawTotal =
    Number(emailEngagement) +
    Number(emiActivity) +
    Number(callResponse) +
    Number(engagementView) +
    Number(extraPoints) +
    readinessPts +
    timeframePts;
  const calculatedScore = Math.max(0, Math.min(100, rawTotal));
  const calculatedTier: "Hot" | "Warm" | "Cold" =
    calculatedScore >= 80 ? "Hot" : calculatedScore >= 70 ? "Warm" : "Cold";

  const handleIntakeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) return;
    setSubmitting(true);
    try {
      const payload = {
        vertical: segment.toLowerCase().includes("loan") || segment.toLowerCase().includes("wealth") ? "finance" : "real_estate",
        segment,
        full_name: fullName.trim(),
        email: email.trim() || `${fullName.trim().toLowerCase().replace(/\s+/g, ".")}@client.in`,
        phone: phone.trim() || "+91 98201 00000",
        city,
        city_tier: "Tier 1",
        occupation: `${segment} · Budget: ${budgetReadiness.replace("_", " ")} · Timeframe: ${purchaseTimeframe.replace("_", " ")}`,
        budget_min: budgetCr * 0.85 * 1e7,
        budget_max: budgetCr * 1e7,
        budget_readiness: budgetReadiness,
        purchase_timeframe: purchaseTimeframe,
        source_channel: sourceChannel,
        website: website.trim() || null,
        views_count: viewsCount,
        pipeline_stage: calculatedTier === "Hot" ? "Visit_Scheduled" : calculatedTier === "Warm" ? "Qualified" : "New",
        current_score: calculatedScore,
        current_tier: calculatedTier,
      };
      const res = await fetch("/api/v1/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const created = await res.json();
        onLeadCreated?.({
          ...created,
          current_score: calculatedScore,
          current_tier: calculatedTier,
        });
      }
      setSubmittedOutcome({
        name: fullName.trim(),
        score: calculatedScore,
        tier: calculatedTier,
        action:
          calculatedTier === "Hot"
            ? "Arrange Call & Appoint Meeting Confirmed"
            : calculatedTier === "Warm"
            ? "Warm Follow-Up & Residence Dossier Queued"
            : "Cold Nurture Sequence Assigned",
        meeting: calculatedTier === "Hot" ? meetingDate : undefined,
      });
      setFullName("");
      setEmail("");
      setPhone("");
    } catch (err) {
      console.error("Intake submission error", err);
    } finally {
      setSubmitting(false);
    }
  };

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
    { label: "Qualified (Score 70+)", count: stats.hot_leads + stats.warm_leads, pct: Math.round(((stats.hot_leads + stats.warm_leads) / total) * 100), color: "bg-[#dfd0b2]" },
    { label: "Private Viewing Scheduled", count: leads.filter((l) => l.pipeline_stage === "Visit_Scheduled").length, pct: Math.max(8, Math.round((leads.filter((l) => l.pipeline_stage === "Visit_Scheduled").length / total) * 100)), color: "bg-emerald-400" },
    { label: "Negotiation & Escrow", count: leads.filter((l) => l.pipeline_stage === "Negotiation").length, pct: Math.max(5, Math.round((leads.filter((l) => l.pipeline_stage === "Negotiation").length / total) * 100)), color: "bg-amber-300" },
    { label: "Closed Estates (Won)", count: stats.won_leads, pct: Math.max(3, Math.round((stats.won_leads / total) * 100)), color: "bg-emerald-500" },
  ];

  const scoreBuckets = [
    { label: "Hot (80–100)", count: stats.hot_leads, bar: "bg-emerald-400" },
    { label: "Warm (70–79)", count: stats.warm_leads, bar: "bg-[#c9a96e]" },
    { label: "Cool (25–69)", count: coolCount, bar: "bg-stone-400" },
    { label: "Cold (0–24)", count: coldCount, bar: "bg-stone-600" },
  ];

  return (
    <div className="space-y-6 animate-luxury-in">
      <div>
        <p className="text-[11px] uppercase tracking-[0.18em] text-[#c9a96e] font-medium">
          Private Client Intelligence
        </p>
        <h1 className="font-serif-luxury text-3xl font-semibold text-[#f3efe7] mt-1">
          Executive Overview
        </h1>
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
          <p className="text-xs text-stone-400">Intent score 80+ (Call &amp; Meeting)</p>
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

      {/* Client Intake & Intent Scoring Form */}
      <form onSubmit={handleIntakeSubmit} className="glass-panel rounded-xl p-6 border border-white/10 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
          <div>
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#c9a96e]">
              Client Intake &amp; Intent Scoring
            </p>
            <h2 className="font-serif-luxury text-2xl font-semibold text-white mt-0.5">
              Evaluate Client &amp; Appoint Meeting
            </h2>
          </div>
          <div className="flex items-center space-x-3 px-4 py-2 rounded-lg bg-black/45 border border-white/10 text-xs">
            <span className="text-stone-400">Total Intent Score:</span>
            <span className="text-lg font-bold text-[#dfd0b2]">{calculatedScore} pts</span>
            <span
              className={`px-2 py-0.5 rounded font-semibold ${
                calculatedTier === "Hot"
                  ? "bg-emerald-500/20 text-emerald-300"
                  : calculatedTier === "Warm"
                  ? "bg-amber-500/20 text-amber-300"
                  : "bg-stone-700 text-stone-300"
              }`}
            >
              {calculatedTier}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <div>
            <label className="text-stone-400 block mb-1">Full Name *</label>
            <input
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Rohan Deshmukh"
              className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white outline-none focus:border-[#c9a96e]/50"
            />
          </div>
          <div>
            <label className="text-stone-400 block mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="rohan@domain.in"
              className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white outline-none focus:border-[#c9a96e]/50"
            />
          </div>
          <div>
            <label className="text-stone-400 block mb-1">Phone</label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98201 44512"
              className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white outline-none focus:border-[#c9a96e]/50"
            />
          </div>
          <div>
            <label className="text-stone-400 block mb-1">Preferred Locality &amp; City</label>
            <input
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white outline-none focus:border-[#c9a96e]/50"
            />
          </div>

          <div>
            <label className="text-stone-400 block mb-1">Segment</label>
            <select
              value={segment}
              onChange={(e) => setSegment(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white outline-none focus:border-[#c9a96e]/50"
            >
              <option value="Luxury Residential">Luxury Residential</option>
              <option value="Penthouse & Sky Villas">Penthouse &amp; Sky Villas</option>
              <option value="Home Loan & Financing">Home Loan &amp; Financing</option>
              <option value="Wealth & Investment">Wealth &amp; Investment</option>
            </select>
          </div>
          <div>
            <label className="text-stone-400 block mb-1">Source</label>
            <select
              value={sourceChannel}
              onChange={(e) => setSourceChannel(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white outline-none focus:border-[#c9a96e]/50"
            >
              <option value="Website">Website</option>
              <option value="Referral Network">Referral Network</option>
              <option value="Google Ads">Google Ads</option>
              <option value="WhatsApp Outreach">WhatsApp Outreach</option>
              <option value="Meta (IG/FB)">Meta (IG/FB)</option>
              <option value="Direct Intake">Direct Intake</option>
            </select>
          </div>
          <div>
            <label className="text-stone-400 block mb-1">Website / Referral URL</label>
            <input
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              placeholder="https://aureliaestates.ai"
              className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white outline-none focus:border-[#c9a96e]/50"
            />
          </div>
          <div>
            <label className="text-stone-400 block mb-1">Property Views</label>
            <input
              type="number"
              min={0}
              value={viewsCount}
              onChange={(e) => setViewsCount(Number(e.target.value))}
              className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white outline-none focus:border-[#c9a96e]/50"
            />
          </div>
          <div>
            <label className="text-stone-400 block mb-1">Budget Readiness</label>
            <select
              value={budgetReadiness}
              onChange={(e) => setBudgetReadiness(e.target.value as any)}
              className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white outline-none focus:border-[#c9a96e]/50"
            >
              <option value="ready">Ready / Pre-Approved (+10 pts)</option>
              <option value="in_progress">Loan In Progress (+5 pts)</option>
              <option value="exploring">Exploring (+0 pts)</option>
            </select>
          </div>
          <div>
            <label className="text-stone-400 block mb-1">Purchase Timeframe</label>
            <select
              value={purchaseTimeframe}
              onChange={(e) => setPurchaseTimeframe(e.target.value as any)}
              className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white outline-none focus:border-[#c9a96e]/50"
            >
              <option value="immediate">Immediate 0–30 Days (+10 pts)</option>
              <option value="1_3_months">1–3 Months (+6 pts)</option>
              <option value="3_6_months">3–6 Months (+3 pts)</option>
              <option value="6_plus">6+ Months (+0 pts)</option>
            </select>
          </div>
          <div>
            <label className="text-stone-400 block mb-1">Budget (₹ Cr)</label>
            <input
              type="number"
              step="0.5"
              min={1}
              value={budgetCr}
              onChange={(e) => setBudgetCr(Number(e.target.value))}
              className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white outline-none focus:border-[#c9a96e]/50"
            />
          </div>
          <div>
            <label className="text-stone-400 block mb-1">Preferred Meeting Slot (for Hot 80+)</label>
            <input
              value={meetingDate}
              onChange={(e) => setMeetingDate(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white outline-none focus:border-[#c9a96e]/50"
            />
          </div>
        </div>

        {/* Engagement Points Sliders */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 text-xs">
          {[
            { label: "Email Engagement", val: emailEngagement, set: setEmailEngagement, max: 20 },
            { label: "EMI Activity", val: emiActivity, set: setEmiActivity, max: 25 },
            { label: "Call Response", val: callResponse, set: setCallResponse, max: 20 },
            { label: "Engagement View", val: engagementView, set: setEngagementView, max: 20 },
            { label: "Additional Intent Pts", val: extraPoints, set: setExtraPoints, max: 20 },
          ].map((item) => (
            <div key={item.label} className="p-3 rounded-lg bg-black/35 border border-white/10 space-y-1.5">
              <div className="flex justify-between">
                <span className="text-stone-300">{item.label}</span>
                <span className="text-[#dfd0b2] font-semibold">{item.val} pts</span>
              </div>
              <input
                type="range"
                min={0}
                max={item.max}
                value={item.val}
                onChange={(e) => item.set(Number(e.target.value))}
                className="w-full accent-[#c9a96e]"
              />
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <p className="text-xs text-stone-400">
            Scoring rule: &le;69 pts = <strong className="text-stone-200">Cold</strong> · 70–79 pts = <strong className="text-[#dfd0b2]">Warm</strong> · 80+ pts = <strong className="text-emerald-300">Hot (Arrange Call &amp; Appoint Meeting)</strong>
          </p>
          <button
            type="submit"
            disabled={submitting}
            className="luxury-gold-btn px-6 py-2.5 rounded-lg text-xs"
          >
            {submitting
              ? "Saving Client..."
              : calculatedTier === "Hot"
              ? "Save Client & Appoint Meeting"
              : "Save & Score Client"}
          </button>
        </div>

        {submittedOutcome && (
          <div
            className={`p-4 rounded-xl border text-xs flex flex-col md:flex-row md:items-center justify-between gap-2 ${
              submittedOutcome.tier === "Hot"
                ? "bg-emerald-500/10 border-emerald-500/35 text-emerald-200"
                : submittedOutcome.tier === "Warm"
                ? "bg-[#c9a96e]/15 border-[#c9a96e]/40 text-[#dfd0b2]"
                : "bg-white/5 border-white/15 text-stone-200"
            }`}
          >
            <div className="flex items-center space-x-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>
                <strong>{submittedOutcome.name}</strong> scored <strong>{submittedOutcome.score} pts ({submittedOutcome.tier})</strong> — {submittedOutcome.action}.
              </span>
            </div>
            {submittedOutcome.meeting && (
              <span className="flex items-center space-x-1.5 font-medium text-white">
                <Calendar className="h-3.5 w-3.5 text-[#c9a96e]" />
                <span>Call &amp; Meeting: {submittedOutcome.meeting}</span>
              </span>
            )}
          </div>
        )}
      </form>

      {/* Priority Radar + Funnel & Score Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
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
