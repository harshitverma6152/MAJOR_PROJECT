import React, { useState, useEffect } from "react";
import { X, MapPin, Phone, Mail, Clock, MessageSquare, CheckCircle2, FileText, Download } from "lucide-react";
import { Lead } from "@/lib/types";

interface LeadDrawerProps {
  lead: Lead | null;
  onClose: () => void;
  onLeadUpdated?: (lead: Lead) => void;
  onBriefZyra?: (prompt: string) => void;
}

const RESIDENCE_MATCHES = [
  { name: "The Aurelia Twilight Villa", location: "Malabar Hill, Mumbai", price: "₹18.50 Cr", match: 94 },
  { name: "Sovereign Skyline Penthouse", location: "Worli Sea Face, Mumbai", price: "₹24.00 Cr", match: 91 },
  { name: "Villa Azure Coastal Sanctuary", location: "Assagao Ridge, Goa", price: "₹14.25 Cr", match: 86 },
];

export const LeadDrawer: React.FC<LeadDrawerProps> = ({
  lead,
  onClose,
  onBriefZyra,
}) => {
  const [detail, setDetail] = useState<any>(null);
  const [showDossier, setShowDossier] = useState(false);

  useEffect(() => {
    setShowDossier(false);
    if (!lead) return;
    fetch(`/api/v1/leads/${lead.id}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) setDetail(data);
      })
      .catch(() => {});
  }, [lead]);

  if (!lead) return null;

  const shapDrivers = detail?.latest_score?.shap_top_drivers || [
    { feature: "EMI & Financing Calculations", impact: 14.2, direction: "positive", explanation: "Active affordability modeling" },
    { feature: "Private Viewing Request", impact: 11.5, direction: "positive", explanation: "Requested site tour details" },
    { feature: "Recency Decay", impact: -4.2, direction: "negative", explanation: "Days since last interaction" },
  ];

  const history: Array<{ score: number; calculated_at: string }> =
    detail?.score_history?.length > 0
      ? detail.score_history
      : [
          { score: Math.max(10, lead.current_score - 18), calculated_at: "" },
          { score: Math.max(15, lead.current_score - 7), calculated_at: "" },
          { score: lead.current_score, calculated_at: "" },
        ];

  const events: any[] = detail?.recent_events || [];

  const getNba = (tier: string) => {
    if (tier === "Hot") return "Assign senior private advisor for immediate outreach within 15 minutes.";
    if (tier === "Warm") return "Send tailored residence dossier and schedule a consultation call.";
    if (tier === "Cool") return "Enroll in curated weekly residence digest and price-alert updates.";
    return "Maintain passive quarterly newsletter; hold direct calls.";
  };

  // Build SVG polyline points for score history
  const w = 320;
  const h = 72;
  const points = history
    .map((pt, i) => {
      const x = history.length === 1 ? w / 2 : (i / (history.length - 1)) * (w - 20) + 10;
      const y = h - 10 - (Math.min(100, Math.max(0, pt.score)) / 100) * (h - 20);
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-xl h-full bg-[#111114]/98 border-l border-white/10 flex flex-col justify-between p-6 overflow-y-auto space-y-6">
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-start justify-between pb-4 border-b border-white/10">
            <div>
              <div className="flex items-center space-x-2 text-xs">
                <span className="font-mono text-[#c9a96e]">{lead.lead_code}</span>
                <span className="px-2 py-0.5 rounded bg-white/10 text-[#dfd0b2]">
                  {lead.current_tier} · {lead.current_score}/100
                </span>
              </div>
              <h2 className="font-serif-luxury text-3xl font-semibold text-[#f3efe7] mt-1">
                {lead.full_name}
              </h2>
              <p className="text-xs text-stone-400 mt-1 flex items-center space-x-3">
                <span className="flex items-center">
                  <MapPin className="h-3 w-3 mr-1 text-[#c9a96e]" />
                  {lead.city}
                </span>
                <span>·</span>
                <span>Budget ₹{(lead.budget_max / 1e7).toFixed(1)} Cr</span>
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-lg text-stone-400 hover:text-white hover:bg-white/5 transition"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Contact & Brief ZYRA */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-white/[0.03] border border-white/10 text-xs text-stone-300">
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <Phone className="h-3.5 w-3.5 text-[#c9a96e]" />
                <span>{lead.phone}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Mail className="h-3.5 w-3.5 text-[#c9a96e]" />
                <span>{lead.email}</span>
              </div>
            </div>
            <button
              onClick={() =>
                onBriefZyra?.(
                  `Brief me on client ${lead.full_name} (${lead.lead_code}) in ${lead.city}, intent score ${lead.current_score} (${lead.current_tier}), budget ₹${(lead.budget_max / 1e7).toFixed(1)} Cr, and suggest the best next step.`
                )
              }
              className="luxury-gold-btn px-4 py-2 rounded-lg text-xs flex items-center space-x-1.5"
            >
              <MessageSquare className="h-3.5 w-3.5" />
              <span>Brief ZYRA</span>
            </button>
          </div>

          {/* Score History Line Chart */}
          <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] uppercase tracking-[0.16em] text-[#c9a96e]">
                Score Trajectory
              </span>
              <span className="text-xs text-stone-400">0–100 Scale</span>
            </div>
            <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-20">
              <polyline
                fill="none"
                stroke="#c9a96e"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={points}
              />
              {history.map((pt, i) => {
                const x = history.length === 1 ? w / 2 : (i / (history.length - 1)) * (w - 20) + 10;
                const y = h - 10 - (Math.min(100, Math.max(0, pt.score)) / 100) * (h - 20);
                return <circle key={i} cx={x} cy={y} r="3.5" fill="#dfd0b2" />;
              })}
            </svg>
          </div>

          {/* Why this score? SHAP Horizontal Bars */}
          <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-3">
            <span className="text-[11px] uppercase tracking-[0.16em] text-[#c9a96e] block">
              Why This Score? (SHAP Drivers)
            </span>
            <div className="space-y-2.5">
              {shapDrivers.map((d: any, i: number) => {
                const val = Number(d.impact) || 0;
                const isPos = d.direction === "positive" || val >= 0;
                const barWidth = Math.min(100, Math.max(12, Math.abs(val) * 3.5));
                return (
                  <div key={i} className="space-y-1 text-xs">
                    <div className="flex justify-between">
                      <span className="text-stone-200">{d.feature}</span>
                      <span className={isPos ? "text-emerald-400 font-medium" : "text-rose-400 font-medium"}>
                        {isPos && val > 0 ? `+${val}` : val} pts
                      </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${isPos ? "bg-emerald-400" : "bg-rose-400"}`}
                        style={{ width: `${barWidth}%` }}
                      />
                    </div>
                    {d.explanation && (
                      <p className="text-[11px] text-stone-400">{d.explanation}</p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recommended Action + Client Dossier */}
          <div className="p-4 rounded-xl bg-[#c9a96e]/10 border border-[#c9a96e]/30 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] uppercase tracking-[0.16em] text-[#dfd0b2] flex items-center space-x-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#c9a96e]" />
                <span>Recommended Action</span>
              </span>
              <button
                onClick={() => setShowDossier((s) => !s)}
                className="text-[11px] px-2.5 py-1 rounded bg-black/40 hover:bg-black/60 text-[#dfd0b2] border border-[#c9a96e]/40 flex items-center space-x-1 transition"
              >
                <FileText className="h-3 w-3" />
                <span>{showDossier ? "Hide Dossier" : "Generate Client Brief"}</span>
              </button>
            </div>
            <p className="text-xs text-stone-200 leading-relaxed">{getNba(lead.current_tier)}</p>

            {showDossier && (
              <div className="mt-3 pt-3 border-t border-white/10 space-y-2 text-xs text-stone-200 animate-luxury-in">
                <p><strong className="text-[#dfd0b2]">Profile:</strong> {lead.full_name} ({lead.occupation || "Private Client"}) seeking {lead.city}, budget ₹{(lead.budget_max / 1e7).toFixed(1)} Cr.</p>
                <p><strong className="text-[#dfd0b2]">Intent Story:</strong> Calibrated at {lead.current_score}/100 ({lead.current_tier} tier) driven by active residence exploration and financing checks.</p>
                <p><strong className="text-[#dfd0b2]">Likely Objections:</strong> Possession timeline clarity, stamp duty structuring, and comparative yield vs Worli/Malabar Hill peers.</p>
                <p><strong className="text-[#dfd0b2]">Recommended Pitch:</strong> Offer a private Saturday architectural walkthrough with RERA-verified floor plans and bespoke banking terms.</p>
                <button
                  onClick={() => {
                    const html = `<html><head><title>Client Dossier - ${lead.full_name}</title><style>body{font-family:Georgia,serif;padding:40px;color:#111;line-height:1.6}h1{border-bottom:1px solid #c9a96e;padding-bottom:8px}</style></head><body><h1>Aurelia Private Estates — Client Dossier</h1><p><strong>Client:</strong> ${lead.full_name} (${lead.lead_code})</p><p><strong>Locality:</strong> ${lead.city}</p><p><strong>Budget:</strong> ₹${(lead.budget_max / 1e7).toFixed(1)} Cr</p><p><strong>Intent Score:</strong> ${lead.current_score}/100 (${lead.current_tier})</p><p><strong>Recommended Action:</strong> ${getNba(lead.current_tier)}</p><p><strong>Likely Objections:</strong> Possession timeline, stamp duty structuring, peer micro-market comparison.</p><p><strong>Recommended Pitch:</strong> Private weekend walkthrough with RERA floor plans and bespoke financing.</p></body></html>`;
                    const w = window.open("", "_blank");
                    if (w) {
                      w.document.write(html);
                      w.document.close();
                      w.print();
                    }
                  }}
                  className="mt-1 px-3 py-1.5 rounded bg-[#c9a96e] text-[#0b0b0c] font-semibold text-[11px] inline-flex items-center space-x-1.5"
                >
                  <Download className="h-3 w-3" />
                  <span>Download PDF</span>
                </button>
              </div>
            )}
          </div>

          {/* Matched Residences */}
          <div className="space-y-2.5">
            <span className="text-[11px] uppercase tracking-[0.16em] text-[#c9a96e] block">
              Matched Residences
            </span>
            {RESIDENCE_MATCHES.map((r) => (
              <div key={r.name} className="p-3 rounded-lg bg-white/[0.03] border border-white/10 flex items-center justify-between text-xs">
                <div>
                  <p className="font-medium text-white">{r.name}</p>
                  <p className="text-[11px] text-stone-400">{r.location} · {r.price}</p>
                </div>
                <span className="px-2 py-0.5 rounded bg-[#c9a96e]/15 text-[#dfd0b2] border border-[#c9a96e]/30 font-medium">
                  {r.match}% match
                </span>
              </div>
            ))}
          </div>

          {/* Activity Timeline */}
          <div className="space-y-2.5">
            <span className="text-[11px] uppercase tracking-[0.16em] text-[#c9a96e] block">
              Recent Activity Timeline
            </span>
            {events.length === 0 ? (
              <p className="text-xs text-stone-500">Initial profile inquiry recorded.</p>
            ) : (
              <div className="space-y-2">
                {events.slice(0, 5).map((ev: any) => (
                  <div key={ev.id} className="flex items-center justify-between text-xs p-2.5 rounded-lg bg-black/30 border border-white/5">
                    <span className="text-stone-200 capitalize">{String(ev.event_type).replace(/_/g, " ")}</span>
                    <span className="text-[11px] text-stone-500 flex items-center">
                      <Clock className="h-3 w-3 mr-1" />
                      {new Date(ev.timestamp).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
