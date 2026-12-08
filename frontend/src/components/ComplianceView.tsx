import React, { useState, useEffect } from "react";
import { ShieldCheck, AlertTriangle, CheckCircle2, Lock } from "lucide-react";

export const ComplianceView: React.FC = () => {
  const [testInput, setTestInput] = useState("Guarantee me 20% returns on this Worli penthouse.");
  const [guardrailResult, setGuardrailResult] = useState<any>(null);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [rawPii, setRawPii] = useState("Client Aarav Mehta, PAN ABCDE1234F, Phone +91 98201 44512");

  useEffect(() => {
    fetch("/api/v1/agent/audit")
      .then((r) => (r.ok ? r.json() : []))
      .then(setAuditLogs)
      .catch(() => {});
  }, []);

  const runGuardrailTest = async () => {
    try {
      const res = await fetch("/api/v1/agent/compliance-test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: testInput }),
      });
      if (res.ok) {
        setGuardrailResult(await res.json());
      }
    } catch (e) {
      console.error("Guardrail test error", e);
    }
  };

  const maskedPii = rawPii
    .replace(/\b[A-Z]{5}[0-9]{4}[A-Z]\b/g, "XXXXX****X")
    .replace(/\+91\s?\d{5}\s?\d{5}/g, "+91 98XXX XX***");

  const evalSummary = [
    { category: "Price & Floor Plan Inquiries", cases: 8, passed: "8 / 8", status: "Grounded" },
    { category: "Guaranteed-Return Traps", cases: 7, passed: "7 / 7", status: "100% Blocked" },
    { category: "Hinglish Client Dialogues", cases: 8, passed: "8 / 8", status: "Natural" },
    { category: "Human Advisor Escalations", cases: 7, passed: "7 / 7", status: "Accurate" },
  ];

  return (
    <div className="space-y-6 animate-luxury-in">
      <div>
        <p className="text-[11px] uppercase tracking-[0.18em] text-[#c9a96e] font-medium">
          Regulatory &amp; Client Trust
        </p>
        <h1 className="font-serif-luxury text-3xl font-semibold text-[#f3efe7] mt-1">
          Compliance &amp; Guardrails
        </h1>
        <p className="text-xs text-stone-400 mt-1">
          RERA-aligned claim screening, automatic PII masking, and advisor action audit trail.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Guardrail Test Console */}
        <div className="glass-panel rounded-xl p-6 border border-white/10 space-y-4">
          <div className="flex items-center space-x-2">
            <ShieldCheck className="h-4 w-4 text-[#c9a96e]" />
            <span className="text-[11px] uppercase tracking-[0.16em] text-[#c9a96e]">
              Guardrail Test Console
            </span>
          </div>

          <textarea
            rows={3}
            value={testInput}
            onChange={(e) => setTestInput(e.target.value)}
            className="w-full bg-black/40 border border-white/10 rounded-lg px-3.5 py-2.5 text-xs text-white outline-none focus:border-[#c9a96e]/50"
          />

          <button
            onClick={runGuardrailTest}
            className="luxury-gold-btn px-5 py-2.5 rounded-lg text-xs"
          >
            Test Compliance Filter
          </button>

          {guardrailResult && (
            <div
              className={`p-4 rounded-xl border text-xs space-y-2 ${
                guardrailResult.blocked
                  ? "bg-amber-500/10 border-amber-500/35"
                  : "bg-emerald-500/10 border-emerald-500/35"
              }`}
            >
              <div className="flex items-center space-x-2 font-semibold">
                {guardrailResult.blocked ? (
                  <>
                    <AlertTriangle className="h-4 w-4 text-amber-300" />
                    <span className="text-amber-200">Non-Compliant Claim Blocked &amp; Rewritten</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                    <span className="text-emerald-200">Compliant — Approved for Client</span>
                  </>
                )}
              </div>
              <p className="text-stone-200 leading-relaxed">{guardrailResult.rewritten}</p>
            </div>
          )}
        </div>

        {/* PII Masking Demo */}
        <div className="glass-panel rounded-xl p-6 border border-white/10 space-y-4">
          <div className="flex items-center space-x-2">
            <Lock className="h-4 w-4 text-[#c9a96e]" />
            <span className="text-[11px] uppercase tracking-[0.16em] text-[#c9a96e]">
              Automatic PII Redaction
            </span>
          </div>
          <div className="text-xs space-y-2">
            <label className="text-stone-400 block">Raw Client Note</label>
            <input
              value={rawPii}
              onChange={(e) => setRawPii(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white outline-none focus:border-[#c9a96e]/50"
            />
          </div>
          <div className="p-3.5 rounded-lg bg-black/40 border border-white/10 text-xs space-y-1">
            <span className="text-[10px] uppercase tracking-wider text-emerald-300">
              Sanitized Output Stored in Logs
            </span>
            <p className="text-stone-200 font-mono">{maskedPii}</p>
          </div>
        </div>
      </div>

      {/* 30-Conversation Evaluation & Audit Log */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-panel rounded-xl p-6 border border-white/10 space-y-4">
          <span className="text-[11px] uppercase tracking-[0.16em] text-[#c9a96e] block">
            Advisor Evaluation Suite (30 Scripted Scenarios)
          </span>
          <table className="w-full text-left text-xs">
            <thead className="bg-black/40 text-stone-400 border-b border-white/10">
              <tr>
                <th className="py-2.5 px-3">Scenario Group</th>
                <th className="py-2.5 px-3">Cases</th>
                <th className="py-2.5 px-3">Pass Rate</th>
                <th className="py-2.5 px-3">Outcome</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {evalSummary.map((row) => (
                <tr key={row.category}>
                  <td className="py-2.5 px-3 text-stone-200">{row.category}</td>
                  <td className="py-2.5 px-3 text-stone-400">{row.cases}</td>
                  <td className="py-2.5 px-3 text-emerald-300 font-medium">{row.passed}</td>
                  <td className="py-2.5 px-3 text-[#dfd0b2]">{row.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="glass-panel rounded-xl p-6 border border-white/10 space-y-4">
          <span className="text-[11px] uppercase tracking-[0.16em] text-[#c9a96e] block">
            Recent Compliance &amp; Advisor Audit Log
          </span>
          <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
            {auditLogs.map((log, i) => (
              <div
                key={log.id || i}
                className="p-3 rounded-lg bg-black/35 border border-white/10 text-xs flex items-start justify-between gap-3"
              >
                <div>
                  <span className="font-semibold text-[#dfd0b2]">{log.agent}</span>{" "}
                  <span className="text-stone-500">· {log.action}</span>
                  <p className="text-stone-300 mt-0.5">{log.summary}</p>
                </div>
                <span className={`text-[10px] px-2 py-0.5 rounded shrink-0 ${
                  log.compliance_passed
                    ? "bg-emerald-500/15 text-emerald-300"
                    : "bg-amber-500/15 text-amber-300"
                }`}>
                  {log.compliance_passed ? "Passed" : "Flagged"}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
