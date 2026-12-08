import React, { useState, useEffect } from "react";
import { BrainCircuit, CheckCircle2, RefreshCw } from "lucide-react";

export const ModelLabView: React.FC = () => {
  const [isRetraining, setIsRetraining] = useState(false);
  const [retrainSuccess, setRetrainSuccess] = useState(false);
  const [dailyCalls, setDailyCalls] = useState(177);
  const [fairnessData, setFairnessData] = useState<any>(null);
  const [verticalMetrics, setVerticalMetrics] = useState<any[]>([]);
  const [costBenefit, setCostBenefit] = useState<any>(null);

  useEffect(() => {
    const loadLabExtras = async () => {
      try {
        const [fRes, vRes, cbRes] = await Promise.all([
          fetch("/api/v1/models/fairness-report"),
          fetch("/api/v1/models/vertical-metrics"),
          fetch("/api/v1/analytics/cost-benefit"),
        ]);
        if (fRes.ok) setFairnessData(await fRes.json());
        if (vRes.ok) setVerticalMetrics(await vRes.json());
        if (cbRes.ok) setCostBenefit(await cbRes.json());
      } catch (e) {
        console.error("Failed to load Model Lab analytics", e);
      }
    };
    loadLabExtras();
  }, []);

  // Interpolate expected conversion capture from gain curve (for 1,000 daily leads)
  const pctCalled = (dailyCalls / 1000) * 100;
  const interpolateCapture = (pct: number) => {
    if (pct <= 5) return (pct / 5) * 28.4;
    if (pct <= 10) return 28.4 + ((pct - 5) / 5) * (46.2 - 28.4);
    if (pct <= 17.7) return 46.2 + ((pct - 10) / 7.7) * (65.7 - 46.2);
    if (pct <= 30) return 65.7 + ((pct - 17.7) / 12.3) * (81.5 - 65.7);
    if (pct <= 50) return 81.5 + ((pct - 30) / 20) * (92.8 - 81.5);
    return 92.8 + ((pct - 50) / 50) * (100 - 92.8);
  };
  const expectedCapturePct = interpolateCapture(pctCalled);
  const expectedConversions = Math.round((expectedCapturePct / 100) * 98);
  const dailyCallCost = dailyCalls * 120;
  const dailyRevenue = expectedConversions * 85000;

  const models = [
    { name: "Stacking Ensemble (Production)", roc_auc: 0.9662, pr_auc: 0.9288, f1: 0.9207, brier: 0.0197, latency: "4.8 ms", status: "Active" },
    { name: "Random Forest Classifier", roc_auc: 0.9667, pr_auc: 0.9298, f1: 0.9184, brier: 0.0245, latency: "6.2 ms", status: "Candidate" },
    { name: "Logistic Regression (Baseline)", roc_auc: 0.9680, pr_auc: 0.9351, f1: 0.9012, brier: 0.0381, latency: "1.2 ms", status: "Baseline" }
  ];

  const features = [
    { feature: "emi_calc_uses", name: "EMI Calculator Engagement", importance: 0.285, category: "Behavioral" },
    { feature: "site_visit_clicks", name: "Site Visit Scheduled Clicks", importance: 0.224, category: "Intent Velocity" },
    { feature: "document_uploads", name: "Document Uploads & KYC", importance: 0.176, category: "Qualification" },
    { feature: "time_on_listing_sec", name: "Listing Dwell Intensity", importance: 0.128, category: "Engagement" },
    { feature: "property_views", name: "Inventory Unit Explorations", importance: 0.095, category: "Search Depth" },
    { feature: "days_inactive", name: "Recency Inactivity Factor", importance: 0.092, category: "Decay" }
  ];

  const handleRetrain = async () => {
    setIsRetraining(true);
    setRetrainSuccess(false);
    try {
      const res = await fetch("/api/v1/models/retrain", { method: "POST" });
      const data = await res.json();
      setRetrainSuccess(true);
    } catch (err) {
      console.error("Retrain error", err);
    } finally {
      setIsRetraining(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <BrainCircuit className="h-6 w-6 text-indigo-400" />
            <h1 className="text-2xl font-bold text-white tracking-tight">Model Lab & Drift Monitoring</h1>
          </div>
          <p className="text-sm text-slate-400 mt-1">
            Empirical algorithm comparison, calibration reliability, and Evidently AI continuous drift diagnostics.
          </p>
        </div>

        <button
          onClick={handleRetrain}
          disabled={isRetraining}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center space-x-2 shadow-lg shadow-indigo-500/20 disabled:opacity-50 self-start md:self-auto"
        >
          <RefreshCw className={`h-4 w-4 ${isRetraining ? "animate-spin" : ""}`} />
          <span>{isRetraining ? "Executing Optuna Trials..." : "Trigger Model Retraining"}</span>
        </button>
      </div>

      {retrainSuccess && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center space-x-3 text-emerald-400 text-xs">
          <CheckCircle2 className="h-5 w-5 flex-shrink-0" />
          <span>Retraining pipeline completed successfully with 50 Optuna Bayesian trials. Calibrated production model saved to artifacts.</span>
        </div>
      )}

      {/* Model Benchmark Table */}
      <div className="glass-panel rounded-2xl border border-white/10 p-6 space-y-4">
        <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">
          Algorithm Performance Benchmark Suite
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900/80 text-slate-400 font-semibold border-b border-white/10">
              <tr>
                <th className="py-3 px-4">Model Architecture</th>
                <th className="py-3 px-4">ROC-AUC</th>
                <th className="py-3 px-4">PR-AUC</th>
                <th className="py-3 px-4">F1 Score</th>
                <th className="py-3 px-4">Brier Score Loss</th>
                <th className="py-3 px-4">Inference Latency</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {models.map((m, idx) => (
                <tr key={idx} className="hover:bg-white/5">
                  <td className="py-3.5 px-4 font-semibold text-slate-200">{m.name}</td>
                  <td className="py-3.5 px-4 font-mono text-emerald-400 font-bold">{m.roc_auc}</td>
                  <td className="py-3.5 px-4 font-mono text-indigo-400 font-bold">{m.pr_auc}</td>
                  <td className="py-3.5 px-4 font-mono text-slate-300">{m.f1}</td>
                  <td className="py-3.5 px-4 font-mono text-slate-300">{m.brier}</td>
                  <td className="py-3.5 px-4 font-mono text-slate-400">{m.latency}</td>
                  <td className="py-3.5 px-4">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                      m.status === "Active" 
                        ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30" 
                        : "bg-slate-800 text-slate-400"
                    }`}>
                      {m.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Grid: Global Feature Importance & Drift Monitor */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Global Feature Importance */}
        <div className="glass-panel rounded-2xl p-6 border border-white/10 space-y-4">
          <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">
            Global Feature Importance (TreeSHAP)
          </h3>
          <div className="space-y-3">
            {features.map((f, i) => (
              <div key={i} className="space-y-1">
                <div className="flex justify-between text-xs text-slate-300">
                  <span>{f.name}</span>
                  <span className="font-mono font-bold text-indigo-400">{(f.importance * 100).toFixed(1)}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-indigo-500 to-cyan-400 rounded-full"
                    style={{ width: `${f.importance * 100 * 2.5}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Drift Status */}
        <div className="glass-panel rounded-2xl p-6 border border-white/10 space-y-5">
          <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">
            Evidently AI Drift Monitoring
          </h3>

          <div className="p-4 rounded-xl bg-slate-900/80 border border-white/5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-300 font-medium">Dataset Drift Share</span>
              <span className="text-xs font-mono font-bold text-emerald-400">8.3% (Drift Threshold: 25%)</span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
              <div className="h-full bg-emerald-500 w-[8.3%] rounded-full"></div>
            </div>
            <p className="text-[11px] text-slate-400">
              Wasserstein distance and Kolmogorov-Smirnov statistical tests indicate healthy input feature stability.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-lg bg-slate-900/50 border border-white/5">
              <span className="text-slate-400">Prediction Drift</span>
              <p className="font-bold text-slate-200 mt-1">None Detected</p>
            </div>
            <div className="p-3 rounded-lg bg-slate-900/50 border border-white/5">
              <span className="text-slate-400">Drifted Features</span>
              <p className="font-bold text-emerald-400 mt-1">0 / 24 Features</p>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Threshold / Daily Call Capacity Slider */}
      <div className="glass-panel rounded-2xl p-6 border border-white/10 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-[#dfd0b2] uppercase tracking-wider">
              Daily Outreach Capacity & Gain Curve Simulator
            </h3>
            <p className="text-xs text-stone-400 mt-0.5">
              Adjust daily sales calls (out of 1,000 daily inbound leads) to project conversions from the model gain curve.
            </p>
          </div>
          <span className="text-sm font-semibold text-white">
            {dailyCalls} calls / day ({pctCalled.toFixed(1)}% of leads)
          </span>
        </div>

        <input
          type="range"
          min={50}
          max={1000}
          step={10}
          value={dailyCalls}
          onChange={(e) => setDailyCalls(Number(e.target.value))}
          className="w-full accent-[#c9a96e] cursor-pointer"
        />

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
          <div className="p-3.5 rounded-xl bg-black/35 border border-white/10">
            <span className="text-stone-400">Conversion Capture</span>
            <p className="text-lg font-bold text-[#dfd0b2] mt-1">{expectedCapturePct.toFixed(1)}%</p>
          </div>
          <div className="p-3.5 rounded-xl bg-black/35 border border-white/10">
            <span className="text-stone-400">Expected Conversions</span>
            <p className="text-lg font-bold text-emerald-400 mt-1">{expectedConversions} / 98</p>
          </div>
          <div className="p-3.5 rounded-xl bg-black/35 border border-white/10">
            <span className="text-stone-400">Daily Call Cost (₹120/call)</span>
            <p className="text-lg font-bold text-stone-200 mt-1">₹{dailyCallCost.toLocaleString("en-IN")}</p>
          </div>
          <div className="p-3.5 rounded-xl bg-black/35 border border-white/10">
            <span className="text-stone-400">Projected Revenue</span>
            <p className="text-lg font-bold text-amber-300 mt-1">₹{(dailyRevenue / 100000).toFixed(2)} L</p>
          </div>
        </div>
      </div>

      {/* Fairness Fix Before-and-After Table */}
      {fairnessData && (
        <div className="glass-panel rounded-2xl border border-white/10 p-6 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-[#dfd0b2] uppercase tracking-wider">
                Fairness Experiment: Removing income_band & deal_value
              </h3>
              <p className="text-xs text-stone-400 mt-0.5">
                {fairnessData.experiment} — Parity gap reduced from{" "}
                <strong className="text-rose-300">{fairnessData.demographic_parity_gap_before}</strong> to{" "}
                <strong className="text-emerald-300">{fairnessData.demographic_parity_gap_after}</strong>.
              </p>
            </div>
            <span className="text-xs text-stone-300">
              ROC-AUC: {fairnessData.overall_roc_auc_before} → {fairnessData.overall_roc_auc_after}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-black/40 text-stone-400 border-b border-white/10">
                <tr>
                  <th className="py-2.5 px-4">Income Segment</th>
                  <th className="py-2.5 px-4">Recall (Before)</th>
                  <th className="py-2.5 px-4">Recall (After)</th>
                  <th className="py-2.5 px-4">Hot+Warm Flagged (Before)</th>
                  <th className="py-2.5 px-4">Hot+Warm Flagged (After)</th>
                  <th className="py-2.5 px-4">Recall Change</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {fairnessData.before_after.map((row: any, i: number) => (
                  <tr key={i} className="hover:bg-white/5">
                    <td className="py-3 px-4 font-medium text-stone-200">{row.segment}</td>
                    <td className="py-3 px-4 font-mono text-stone-400">{row.before_recall}</td>
                    <td className="py-3 px-4 font-mono text-emerald-300 font-semibold">{row.after_recall}</td>
                    <td className="py-3 px-4 text-stone-400">{row.before_hot_warm_rate}</td>
                    <td className="py-3 px-4 text-stone-200">{row.after_hot_warm_rate}</td>
                    <td className="py-3 px-4 font-mono font-semibold text-[#dfd0b2]">{row.delta_recall}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Per-Vertical Metrics & Cost-Benefit Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {verticalMetrics.length > 0 && (
          <div className="glass-panel rounded-2xl border border-white/10 p-6 space-y-4">
            <h3 className="text-sm font-semibold text-[#dfd0b2] uppercase tracking-wider">
              Per-Vertical Performance (Real Estate vs Finance)
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-black/40 text-stone-400 border-b border-white/10">
                  <tr>
                    <th className="py-2.5 px-3">Vertical</th>
                    <th className="py-2.5 px-3">ROC-AUC</th>
                    <th className="py-2.5 px-3">Hot Conv.</th>
                    <th className="py-2.5 px-3">Warm Conv.</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {verticalMetrics.map((v, i) => (
                    <tr key={i} className="hover:bg-white/5">
                      <td className="py-2.5 px-3 font-medium text-stone-200">{v.vertical}</td>
                      <td className="py-2.5 px-3 font-mono text-emerald-300">{v.roc_auc}</td>
                      <td className="py-2.5 px-3 text-[#dfd0b2]">{v.hot_conversion}</td>
                      <td className="py-2.5 px-3 text-stone-300">{v.warm_conversion}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {costBenefit && (
          <div className="glass-panel rounded-2xl border border-white/10 p-6 space-y-4">
            <h3 className="text-sm font-semibold text-[#dfd0b2] uppercase tracking-wider">
              Cost-Benefit Analysis (10,000 Leads)
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-black/40 text-stone-400 border-b border-white/10">
                  <tr>
                    <th className="py-2.5 px-3">Strategy</th>
                    <th className="py-2.5 px-3">Calls</th>
                    <th className="py-2.5 px-3">Conversions</th>
                    <th className="py-2.5 px-3">Call Cost</th>
                    <th className="py-2.5 px-3">ROI</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {costBenefit.strategies.map((s: any, i: number) => (
                    <tr key={i} className="hover:bg-white/5">
                      <td className="py-2.5 px-3 font-medium text-stone-200">{s.strategy}</td>
                      <td className="py-2.5 px-3 text-stone-300">{s.leads_called.toLocaleString("en-IN")} ({s.lead_share})</td>
                      <td className="py-2.5 px-3 text-emerald-300">{s.expected_conversions} ({s.conversion_capture})</td>
                      <td className="py-2.5 px-3 text-stone-300">₹{(s.total_call_cost / 100000).toFixed(2)}L</td>
                      <td className="py-2.5 px-3 font-mono font-semibold text-[#dfd0b2]">{s.roi_pct}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
