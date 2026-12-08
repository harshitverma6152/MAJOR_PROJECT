import React, { useState } from "react";
import { Play, CheckCircle2, AlertTriangle, Calendar, ArrowRight } from "lucide-react";

interface TraceStep {
  agent: string;
  role: string;
  action: string;
  duration_ms: number;
  status: string;
}

const CREW_NODES = [
  { id: "Scout", role: "Intent & Scoring", desc: "Scores engagement & assigns tier" },
  { id: "Concierge", role: "Client Dialogue", desc: "Drafts English/Hinglish reply" },
  { id: "Match", role: "Residence Match", desc: "Ranks estates by locality & budget" },
  { id: "Compliance", role: "Guardrail Shield", desc: "Blocks guarantees & masks PII" },
  { id: "Scheduler", role: "Private Viewing", desc: "Reserves viewing & issues confirmation" },
];

export const AIAgentStudioView: React.FC = () => {
  const [clientName, setClientName] = useState("Aarav Mehta");
  const [locality, setLocality] = useState("Malabar Hill, Mumbai");
  const [message, setMessage] = useState("Looking for a sea-facing villa with EMI details and a Saturday viewing.");
  const [isRunning, setIsRunning] = useState(false);
  const [visibleSteps, setVisibleSteps] = useState<TraceStep[]>([]);
  const [confirmation, setConfirmation] = useState<any>(null);

  const runCrew = async () => {
    setIsRunning(true);
    setVisibleSteps([]);
    setConfirmation(null);
    try {
      const res = await fetch("/api/v1/agent/crew-run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ client_name: clientName, locality, message }),
      });
      const data = await res.json();
      const trace: TraceStep[] = data.trace || [];
      for (let i = 0; i < trace.length; i++) {
        await new Promise((r) => setTimeout(r, 260));
        setVisibleSteps((prev) => [...prev, trace[i]]);
      }
      setConfirmation(data.confirmation || null);
    } catch (e) {
      console.error("Crew execution error", e);
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="space-y-6 animate-luxury-in">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#c9a96e] font-medium">
            Multi-Agent Orchestration
          </p>
          <h1 className="font-serif-luxury text-3xl font-semibold text-[#f3efe7] mt-1">
            Concierge Studio
          </h1>
          <p className="text-xs text-stone-400 mt-1">
            Five-agent LangGraph workflow with offline fallback, live execution trace, and private viewing confirmation.
          </p>
        </div>
      </div>

      {/* Gold / Dark Node Graph */}
      <div className="glass-panel rounded-xl p-6 border border-white/10 space-y-4">
        <span className="text-[11px] uppercase tracking-[0.16em] text-[#c9a96e] block">
          Agent Workflow Graph
        </span>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 items-center">
          {CREW_NODES.map((node, i) => {
            const active = visibleSteps.some((s) => s.agent === node.id);
            return (
              <div key={node.id} className="relative flex items-center">
                <div
                  className={`w-full p-4 rounded-xl border transition-all duration-300 ${
                    active
                      ? "bg-[#c9a96e]/15 border-[#c9a96e]/60"
                      : "bg-black/40 border-white/10"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-serif-luxury text-lg font-semibold text-[#f3efe7]">
                      {node.id}
                    </span>
                    <span className="text-[10px] font-mono text-[#c9a96e]">0{i + 1}</span>
                  </div>
                  <p className="text-[11px] text-[#dfd0b2] mt-0.5">{node.role}</p>
                  <p className="text-[11px] text-stone-400 mt-1.5 leading-relaxed">{node.desc}</p>
                </div>
                {i < CREW_NODES.length - 1 && (
                  <ArrowRight className="hidden md:block h-4 w-4 text-[#c9a96e]/50 mx-1 shrink-0" />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Crew Console + Live Agent Trace */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Input & Run */}
        <div className="glass-panel rounded-xl p-6 border border-white/10 space-y-4">
          <span className="text-[11px] uppercase tracking-[0.16em] text-[#c9a96e] block">
            Simulate Client Inquiry
          </span>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="text-stone-400 block mb-1">Client Name</label>
              <input
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white outline-none focus:border-[#c9a96e]/50"
              />
            </div>
            <div>
              <label className="text-stone-400 block mb-1">Preferred Locality</label>
              <input
                value={locality}
                onChange={(e) => setLocality(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white outline-none focus:border-[#c9a96e]/50"
              />
            </div>
          </div>

          <div className="text-xs">
            <label className="text-stone-400 block mb-1">Client Message</label>
            <textarea
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white outline-none focus:border-[#c9a96e]/50"
            />
          </div>

          <button
            onClick={runCrew}
            disabled={isRunning}
            className="luxury-gold-btn px-5 py-2.5 rounded-lg text-xs flex items-center space-x-2 disabled:opacity-50"
          >
            <Play className="h-3.5 w-3.5" />
            <span>{isRunning ? "Running 5-Agent Crew..." : "Run 5-Agent Crew"}</span>
          </button>

          {confirmation && (
            <div className="p-4 rounded-xl bg-[#c9a96e]/10 border border-[#c9a96e]/35 space-y-1.5 text-xs">
              <div className="flex items-center space-x-2 text-[#dfd0b2] font-semibold">
                <Calendar className="h-4 w-4 text-[#c9a96e]" />
                <span>Private Viewing Confirmed · {confirmation.reference}</span>
              </div>
              <p className="text-stone-200">{confirmation.residence}</p>
              <p className="text-stone-400">{confirmation.slot} · {confirmation.advisor}</p>
            </div>
          )}
        </div>

        {/* Right: Live Agent Trace */}
        <div className="glass-panel rounded-xl p-6 border border-white/10 space-y-4">
          <span className="text-[11px] uppercase tracking-[0.16em] text-[#c9a96e] block">
            Live Agent Trace
          </span>
          {visibleSteps.length === 0 ? (
            <p className="text-xs text-stone-500 py-8 text-center">
              Click &ldquo;Run 5-Agent Crew&rdquo; to inspect each agent&apos;s execution step and latency.
            </p>
          ) : (
            <div className="space-y-2.5">
              {visibleSteps.map((step, i) => (
                <div
                  key={i}
                  className="p-3.5 rounded-lg bg-black/35 border border-white/10 flex items-start justify-between gap-3 text-xs animate-luxury-in"
                >
                  <div className="flex items-start space-x-2.5">
                    {step.status === "blocked" ? (
                      <AlertTriangle className="h-4 w-4 text-amber-400 mt-0.5 shrink-0" />
                    ) : (
                      <CheckCircle2 className="h-4 w-4 text-emerald-400 mt-0.5 shrink-0" />
                    )}
                    <div>
                      <p className="font-semibold text-[#f3efe7]">
                        {step.agent} <span className="text-stone-400 font-normal">· {step.role}</span>
                      </p>
                      <p className="text-stone-300 mt-0.5">{step.action}</p>
                    </div>
                  </div>
                  <span className="font-mono text-[11px] text-[#c9a96e] shrink-0">
                    {step.duration_ms} ms
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
