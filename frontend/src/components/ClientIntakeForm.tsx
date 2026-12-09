import React, { useState } from "react";
import { Calendar, CheckCircle2 } from "lucide-react";
import { Lead } from "@/lib/types";

interface ClientIntakeFormProps {
  onLeadCreated?: (lead: Lead) => void;
}

export const ClientIntakeForm: React.FC<ClientIntakeFormProps> = ({ onLeadCreated }) => {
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
  const [purchaseRequest, setPurchaseRequest] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedOutcome, setSubmittedOutcome] = useState<{
    name: string;
    score: number;
    tier: "Hot" | "Warm" | "Cold";
    action: string;
    meeting?: string;
  } | null>(null);

  const readinessPts = budgetReadiness === "ready" ? 10 : budgetReadiness === "in_progress" ? 5 : 0;
  const timeframePts =
    purchaseTimeframe === "immediate" ? 10 : purchaseTimeframe === "1_3_months" ? 6 : purchaseTimeframe === "3_6_months" ? 3 : 0;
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

  const handleSubmit = async (e: React.FormEvent) => {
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

  return (
    <form id="client-intake-form" onSubmit={handleSubmit} className="glass-panel rounded-xl p-6 border border-white/10 space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#c9a96e]">
            Client Intake &amp; Intent Scoring
          </p>
          <h2 className="font-serif-luxury text-2xl font-semibold text-white mt-0.5">
            Register Client &amp; Appoint Meeting
          </h2>
        </div>
        <div className="flex items-center space-x-3 px-4 py-2 rounded-lg bg-black/45 border border-white/10 text-xs">
          <span className="text-stone-400">Intent Score:</span>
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
          <label className="text-stone-400 block mb-1">Phone No.</label>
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
          <label className="text-stone-400 block mb-1">Meeting Slot (for Hot 80+)</label>
          <input
            value={meetingDate}
            onChange={(e) => setMeetingDate(e.target.value)}
            className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white outline-none focus:border-[#c9a96e]/50"
          />
        </div>
      </div>

      <div className="text-xs">
        <label className="text-stone-400 block mb-1">Your Purchase Request / Requirement</label>
        <input
          value={purchaseRequest}
          onChange={(e) => setPurchaseRequest(e.target.value)}
          placeholder="e.g. Looking to buy a 5 BHK sea-facing villa immediately or within 15 days..."
          className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white outline-none focus:border-[#c9a96e]/50"
        />
      </div>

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
          Scoring rule: &le;69 pts = <strong className="text-stone-200">Cold</strong> · 70–79 pts ={" "}
          <strong className="text-[#dfd0b2]">Warm</strong> · 80+ pts ={" "}
          <strong className="text-emerald-300">Hot (Arrange Call &amp; Appoint Meeting)</strong>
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
              <strong>{submittedOutcome.name}</strong> scored{" "}
              <strong>{submittedOutcome.score} pts ({submittedOutcome.tier})</strong> — {submittedOutcome.action}.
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

      {purchaseTimeframe === "immediate" && (
        <div className="p-4 rounded-xl bg-black/40 border border-[#c9a96e]/30 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase tracking-[0.16em] text-[#c9a96e] font-medium">
              Immediate Purchase — Best Recommended Dealers
            </span>
            <span className="text-[11px] text-stone-400">Priority 15-min Desk</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            {[
              {
                name: "Vikramaditya Oberoi",
                desk: "Aurelia South Mumbai & Coastal Desk",
                specialty: "Sea-Facing Villas & Penthouses (₹12–35 Cr)",
                rera: "A51900001842",
                contact: "+91 22 4890 1100",
              },
              {
                name: "Nandini Singhania",
                desk: "Aurelia NCR & Highland Estates",
                specialty: "DLF Camellias, Gurugram & Shimla Chalets",
                rera: "HRERA-PKL-REA-2024-912",
                contact: "+91 124 410 8800",
              },
              {
                name: "Siddharth Rao",
                desk: "Aurelia Bengaluru & Goa Private Office",
                specialty: "Sadashivanagar & Assagao Boutique Villas",
                rera: "PRM/KA/RERA/1251/446",
                contact: "+91 80 4120 7700",
              },
            ].map((dealer) => (
              <div key={dealer.name} className="p-3 rounded-lg bg-white/[0.03] border border-white/10 space-y-1">
                <p className="font-semibold text-[#f3efe7]">{dealer.name}</p>
                <p className="text-[11px] text-[#dfd0b2]">{dealer.desk}</p>
                <p className="text-[11px] text-stone-400">{dealer.specialty}</p>
                <p className="text-[10px] text-stone-500 font-mono">RERA: {dealer.rera} · {dealer.contact}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </form>
  );
};
