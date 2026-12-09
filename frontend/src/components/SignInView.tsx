import React, { useState } from "react";
import { X, ArrowRight } from "lucide-react";
import { Lead } from "@/lib/types";

interface SignInViewProps {
  onSignedIn: (lead: Lead) => void;
  onClose?: () => void;
  fullPage?: boolean;
}

export const SignInView: React.FC<SignInViewProps> = ({ onSignedIn, onClose, fullPage = false }) => {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("Malabar Hill, Mumbai");
  const [segment, setSegment] = useState("Luxury Residential");
  const [budgetCr, setBudgetCr] = useState(18.5);
  const [budgetReadiness, setBudgetReadiness] = useState<"ready" | "in_progress" | "exploring">("in_progress");
  const [purchaseTimeframe, setPurchaseTimeframe] = useState<"immediate" | "1_3_months" | "3_6_months" | "6_plus">("1_3_months");
  const [loading, setLoading] = useState(false);

  // Compute initial Intent Score & Tier (<=69 Cold, 70-79 Warm, 80+ Hot)
  const budgetPts = budgetCr >= 20 ? 35 : budgetCr >= 14 ? 30 : 22;
  const readinessPts = budgetReadiness === "ready" ? 28 : budgetReadiness === "in_progress" ? 22 : 12;
  const timeframePts = purchaseTimeframe === "immediate" ? 25 : purchaseTimeframe === "1_3_months" ? 18 : purchaseTimeframe === "3_6_months" ? 12 : 6;
  const initialScore = Math.min(100, budgetPts + readinessPts + timeframePts);
  const initialTier: "Hot" | "Warm" | "Cold" =
    initialScore >= 80 ? "Hot" : initialScore >= 70 ? "Warm" : "Cold";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim()) return;
    setLoading(true);
    try {
      const payload = {
        vertical: segment.toLowerCase().includes("loan") || segment.toLowerCase().includes("wealth") ? "finance" : "real_estate",
        segment,
        full_name: fullName.trim(),
        email: email.trim(),
        phone: phone.trim() || "+91 98201 44512",
        city,
        city_tier: "Tier 1",
        occupation: `${segment} · ${budgetReadiness.replace("_", " ")} · ${purchaseTimeframe.replace("_", " ")}`,
        budget_min: budgetCr * 0.85 * 1e7,
        budget_max: budgetCr * 1e7,
        budget_readiness: budgetReadiness,
        purchase_timeframe: purchaseTimeframe,
        source_channel: "Website",
        website: typeof window !== "undefined" ? window.location.origin : "https://aureliaestates.ai",
        views_count: 1,
        pipeline_stage: initialTier === "Hot" ? "Visit_Scheduled" : initialTier === "Warm" ? "Qualified" : "New",
        current_score: initialScore,
        current_tier: initialTier,
      };

      const res = await fetch("/api/v1/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const created: Lead = await res.json();
        onSignedIn(created);
      } else {
        onSignedIn({
          id: `lead-${Date.now()}`,
          lead_code: `AE-${Math.floor(20000 + Math.random() * 79999)}`,
          vertical: payload.vertical,
          full_name: payload.full_name,
          email: payload.email,
          phone: payload.phone,
          city: payload.city,
          city_tier: "Tier 1",
          budget_min: payload.budget_min,
          budget_max: payload.budget_max,
          source_channel: "Website",
          pipeline_stage: payload.pipeline_stage,
          current_score: initialScore,
          current_tier: initialTier,
          last_activity_at: new Date().toISOString(),
          created_at: new Date().toISOString(),
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={`${
        fullPage ? "relative min-h-screen" : "fixed inset-0 z-50"
      } flex items-center justify-center p-4 bg-[#0b0b0c]`}
    >
      {fullPage && (
        <>
          <div
            className="fixed inset-0 z-0 bg-cover bg-center"
            style={{ backgroundImage: "url('/images/hero-villa.jpg')" }}
          />
          <div className="fixed inset-0 z-0 bg-gradient-to-br from-[#0b0b0c]/90 via-[#0b0b0c]/80 to-[#0b0b0c]/95" />
        </>
      )}
      <div className="relative z-10 w-full max-w-lg rounded-2xl bg-[#111114]/95 backdrop-blur-xl border border-white/15 p-7 shadow-2xl space-y-6 animate-luxury-in">
        {onClose && !fullPage && (
          <button
            onClick={onClose}
            className="absolute top-5 right-5 p-2 rounded-lg text-stone-400 hover:text-white hover:bg-white/5 transition"
          >
            <X className="h-4 w-4" />
          </button>
        )}

        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#c9a96e] font-medium">
            Aurelia Private Estates
          </p>
          <h2 className="font-serif-luxury text-3xl font-semibold text-[#f3efe7] mt-1">
            Client Sign In
          </h2>
          <p className="text-xs text-stone-400 mt-1">
            Your profile, residence views, and ZYRA conversations are saved to the Client Directory with a live intent score.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="text-stone-400 block mb-1">Full Name *</label>
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Aarav Mehta"
                className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2.5 text-white outline-none focus:border-[#c9a96e]/60"
              />
            </div>
            <div>
              <label className="text-stone-400 block mb-1">Email Address *</label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="aarav@domain.in"
                className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2.5 text-white outline-none focus:border-[#c9a96e]/60"
              />
            </div>
            <div>
              <label className="text-stone-400 block mb-1">Phone No.</label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98201 44512"
                className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2.5 text-white outline-none focus:border-[#c9a96e]/60"
              />
            </div>
            <div>
              <label className="text-stone-400 block mb-1">Preferred City / Locality</label>
              <input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2.5 text-white outline-none focus:border-[#c9a96e]/60"
              />
            </div>
            <div>
              <label className="text-stone-400 block mb-1">Segment</label>
              <select
                value={segment}
                onChange={(e) => setSegment(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2.5 text-white outline-none focus:border-[#c9a96e]/60"
              >
                <option value="Luxury Residential">Luxury Residential</option>
                <option value="Penthouse & Sky Villas">Penthouse &amp; Sky Villas</option>
                <option value="Home Loan & Financing">Home Loan &amp; Financing</option>
                <option value="Wealth & Investment">Wealth &amp; Investment</option>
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
                className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2.5 text-white outline-none focus:border-[#c9a96e]/60"
              />
            </div>
            <div>
              <label className="text-stone-400 block mb-1">Budget Readiness</label>
              <select
                value={budgetReadiness}
                onChange={(e) => setBudgetReadiness(e.target.value as any)}
                className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2.5 text-white outline-none focus:border-[#c9a96e]/60"
              >
                <option value="ready">Ready / Pre-Approved</option>
                <option value="in_progress">Loan In Progress</option>
                <option value="exploring">Exploring</option>
              </select>
            </div>
            <div>
              <label className="text-stone-400 block mb-1">Purchase Timeframe</label>
              <select
                value={purchaseTimeframe}
                onChange={(e) => setPurchaseTimeframe(e.target.value as any)}
                className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2.5 text-white outline-none focus:border-[#c9a96e]/60"
              >
                <option value="immediate">Immediate (0–30 Days)</option>
                <option value="1_3_months">1–3 Months</option>
                <option value="3_6_months">3–6 Months</option>
                <option value="6_plus">6+ Months</option>
              </select>
            </div>
          </div>

          <div className="p-3 rounded-lg bg-black/40 border border-white/10 flex items-center justify-between">
            <span className="text-stone-400">Initial Intent Score:</span>
            <span className="font-semibold text-[#dfd0b2]">
              {initialScore} pts ·{" "}
              <span
                className={
                  initialTier === "Hot"
                    ? "text-emerald-300"
                    : initialTier === "Warm"
                    ? "text-amber-300"
                    : "text-stone-300"
                }
              >
                {initialTier}
              </span>
            </span>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full luxury-gold-btn py-3 rounded-lg text-xs flex items-center justify-center space-x-2"
          >
            <span>{loading ? "Signing In..." : "Sign In & Enter Portfolio"}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
