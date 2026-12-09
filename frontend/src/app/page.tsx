"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Search, Volume2, VolumeX, X } from "lucide-react";
import { Sidebar } from "@/components/Sidebar";
import { LandingShowcaseView } from "@/components/LandingShowcaseView";
import { CommandCenterView } from "@/components/CommandCenterView";
import { LeadsCRMView } from "@/components/LeadsCRMView";
import { PipelineKanbanView } from "@/components/PipelineKanbanView";
import { WhatIfSimulatorView } from "@/components/WhatIfSimulatorView";
import { AIAgentStudioView } from "@/components/AIAgentStudioView";
import { ComplianceView } from "@/components/ComplianceView";
import { LeadDrawer } from "@/components/LeadDrawer";
import { GeminiChatbot } from "@/components/GeminiChatbot";
import { SignInView } from "@/components/SignInView";
import { Lead, KPIStats } from "@/lib/types";

interface ViewTheme {
  image: string;
  overlay: string;
}

const VIEW_THEMES: Record<string, ViewTheme> = {
  landing: {
    image: "/images/hero-villa.jpg",
    overlay: "from-[#0b0b0c]/94 via-[#0b0b0c]/88 to-[#0b0b0c]/95",
  },
  command: {
    image: "/images/penthouse-lounge.jpg",
    overlay: "from-[#090b10]/94 via-[#0d1018]/88 to-[#090b10]/95",
  },
  crm: {
    image: "/images/marble-foyer.jpg",
    overlay: "from-[#0e0c0a]/94 via-[#14110e]/88 to-[#0b0a09]/95",
  },
  pipeline: {
    image: "/images/coastal-estate.jpg",
    overlay: "from-[#090f0d]/94 via-[#0d1512]/88 to-[#080c0b]/95",
  },
  agent: {
    image: "/images/alpine-chalet.jpg",
    overlay: "from-[#0e0b09]/94 via-[#15110e]/88 to-[#0a0807]/95",
  },
  simulator: {
    image: "/images/desert-estate.jpg",
    overlay: "from-[#100b0d]/94 via-[#161013]/88 to-[#0a0809]/95",
  },
  compliance: {
    image: "/images/marble-foyer.jpg",
    overlay: "from-[#0b0c10]/94 via-[#101218]/88 to-[#090a0d]/95",
  },
};

export default function DashboardPage() {
  const [currentTab, setCurrentTab] = useState("landing");
  const [leads, setLeads] = useState<Lead[]>([]);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [recentLiveEvent, setRecentLiveEvent] = useState<any>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatExternalPrompt, setChatExternalPrompt] = useState<string | null>(null);

  // Command palette, Toast & Sound
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState("");
  const [toast, setToast] = useState<{ title: string; body: string } | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [signedInUser, setSignedInUser] = useState<Lead | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [showSignIn, setShowSignIn] = useState(false);

  const [stats, setStats] = useState<KPIStats>({
    total_leads: 400,
    hot_leads: 77,
    warm_leads: 59,
    won_leads: 18,
    avg_score: 40.3,
    conversion_rate: 4.5,
    revenue_at_risk: "$142,500",
  });

  const playChime = useCallback(() => {
    if (!soundEnabled || typeof window === "undefined") return;
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(660, ctx.currentTime);
      gain.gain.setValueAtTime(0.05, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.35);
    } catch {
      // Audio optional
    }
  }, [soundEnabled]);

  const showPriorityToast = useCallback(
    (title: string, body: string) => {
      setToast({ title, body });
      playChime();
      setTimeout(() => setToast(null), 5000);
    },
    [playChime]
  );

  const loadData = useCallback(async () => {
    try {
      const [leadsRes, kpisRes] = await Promise.all([
        fetch("/api/v1/leads?limit=400"),
        fetch("/api/v1/leads/summary/kpis"),
      ]);
      if (leadsRes.ok) {
        let fetched: Lead[] = await leadsRes.json();
        if (typeof window !== "undefined") {
          try {
            const saved = localStorage.getItem("aurelia_signed_in_client");
            if (saved) {
              const parsed: Lead = JSON.parse(saved);
              fetched = [parsed, ...fetched.filter((l) => l.id !== parsed.id)];
            }
          } catch {}
        }
        setLeads(fetched);
      }
      if (kpisRes.ok) setStats(await kpisRes.json());
    } catch (err) {
      console.error("Failed to load initial data", err);
    }
  }, []);

  useEffect(() => {
    loadData();
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem("aurelia_signed_in_client");
        if (saved) {
          const parsed: Lead = JSON.parse(saved);
          setSignedInUser(parsed);
          setLeads((prev) => (prev.some((l) => l.id === parsed.id) ? prev : [parsed, ...prev]));
        }
      } catch {}
    }
    setAuthChecked(true);
  }, [loadData]);

  const updateClientScoreInState = useCallback(
    (leadId: string, newScore: number, newTier: string) => {
      setLeads((prev) =>
        prev.map((l) =>
          l.id === leadId
            ? { ...l, current_score: newScore, current_tier: newTier as Lead["current_tier"], last_activity_at: new Date().toISOString() }
            : l
        )
      );
      setSignedInUser((prev) => {
        if (!prev || prev.id !== leadId) return prev;
        const updated = { ...prev, current_score: newScore, current_tier: newTier as Lead["current_tier"] };
        if (typeof window !== "undefined") {
          localStorage.setItem("aurelia_signed_in_client", JSON.stringify(updated));
        }
        return updated;
      });
      if (newTier === "Hot") {
        showPriorityToast("Hot Client — Call & Meeting", `Intent score reached ${newScore} pts`);
      }
    },
    [showPriorityToast]
  );

  const trackUserActivity = useCallback(
    async (eventType: string, weight: number, meta?: Record<string, any>) => {
      if (!signedInUser) return;
      try {
        const res = await fetch("/api/v1/events", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            lead_id: signedInUser.id,
            event_type: eventType,
            intent_weight: weight,
            event_metadata: meta || {},
          }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.new_score !== undefined && data.new_tier) {
            updateClientScoreInState(signedInUser.id, data.new_score, data.new_tier);
            return;
          }
        }
      } catch {}
      const fallbackScore = Math.min(99, Math.round((signedInUser.current_score + weight) * 10) / 10);
      const fallbackTier = fallbackScore >= 80 ? "Hot" : fallbackScore >= 70 ? "Warm" : fallbackScore >= 25 ? "Cool" : "Cold";
      updateClientScoreInState(signedInUser.id, fallbackScore, fallbackTier);
    },
    [signedInUser, updateClientScoreInState]
  );

  const handleTabChange = (tab: string) => {
    setCurrentTab(tab);
    trackUserActivity("page_view", 3, { page: tab });
  };

  // Cmd/Ctrl+K listener
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((o) => !o);
      } else if (e.key === "Escape") {
        setCmdOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const isLocal = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1";
    if (!isLocal) return;

    let ws: WebSocket | null = null;
    const connectWs = () => {
      ws = new WebSocket(`ws://${window.location.hostname}:8000/ws/leads`);

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);
          if (msg.type === "LIVE_SIMULATOR_EVENT" || msg.type === "LIVE_EVENT") {
            setRecentLiveEvent(msg.data);
            setLeads((prev) =>
              prev.map((l) => {
                if (l.id === msg.data.lead_id) {
                  return {
                    ...l,
                    current_score: msg.data.new_score,
                    current_tier: msg.data.new_tier,
                    last_activity_at: msg.data.timestamp,
                  };
                }
                return l;
              })
            );
            if (msg.data.new_tier === "Hot") {
              showPriorityToast(
                "Priority Buyer Alert",
                `${msg.data.lead_name} reached ${msg.data.new_score} (Hot Tier)`
              );
            }
            fetch("/api/v1/leads/summary/kpis")
              .then((r) => (r.ok ? r.json() : null))
              .then((kpisData) => {
                if (kpisData) setStats(kpisData);
              })
              .catch(() => {});
          }
        } catch (e) {
          console.error("WS error parsing message", e);
        }
      };

      ws.onclose = () => {
        setTimeout(connectWs, 3000);
      };
    };

    connectWs();
    return () => {
      ws?.close();
    };
  }, [showPriorityToast]);

  const activeTheme = VIEW_THEMES[currentTab] || VIEW_THEMES.landing;

  if (!authChecked) {
    return <div className="min-h-screen bg-[#0b0b0c]" />;
  }

  if (!signedInUser) {
    return (
      <SignInView
        fullPage
        onSignedIn={(newLead) => {
          setSignedInUser(newLead);
          if (typeof window !== "undefined") {
            localStorage.setItem("aurelia_signed_in_client", JSON.stringify(newLead));
          }
          setLeads((prev) => [newLead, ...prev.filter((l) => l.id !== newLead.id)]);
          setStats((prev) => ({
            ...prev,
            total_leads: prev.total_leads + 1,
            hot_leads: newLead.current_tier === "Hot" ? prev.hot_leads + 1 : prev.hot_leads,
            warm_leads: newLead.current_tier === "Warm" ? prev.warm_leads + 1 : prev.warm_leads,
          }));
          showPriorityToast(
            `${newLead.current_tier} Client Saved`,
            `${newLead.full_name} saved in Client Directory (${newLead.current_score} pts · ${newLead.current_tier})`
          );
        }}
      />
    );
  }

  const handleOpenChatbot = (initialPrompt?: string) => {
    if (initialPrompt) {
      setChatExternalPrompt(initialPrompt);
    }
    setIsChatOpen(true);
  };

  const navActions = [
    { id: "landing", label: "Go to Residences Showcase" },
    { id: "command", label: "Go to Executive Overview" },
    { id: "crm", label: "Go to Client Directory" },
    { id: "pipeline", label: "Go to Acquisition Pipeline & Experiments" },
    { id: "agent", label: "Go to Concierge Studio (5-Agent Crew)" },
    { id: "simulator", label: "Go to Intent Simulator" },
    { id: "compliance", label: "Go to Compliance & Guardrails" },
  ];

  return (
    <div className="relative flex min-h-screen bg-[#0b0b0c] text-stone-100 overflow-hidden">
      {/* Per-View Architectural Background */}
      <div
        className="fixed inset-0 z-0 bg-cover bg-center transition-all duration-700"
        style={{ backgroundImage: `url('${activeTheme.image}')` }}
      />
      <div
        className={`fixed inset-0 z-0 bg-gradient-to-br ${activeTheme.overlay} transition-all duration-700`}
      />

      {/* Sidebar */}
      <Sidebar
        currentTab={currentTab}
        setCurrentTab={handleTabChange}
        onOpenChatbot={() => handleOpenChatbot()}
        signedInUser={signedInUser}
        onOpenSignIn={() => setShowSignIn(true)}
        onSignOut={() => {
          setSignedInUser(null);
          if (typeof window !== "undefined") localStorage.removeItem("aurelia_signed_in_client");
        }}
      />

      {/* Main Content */}
      <main className="relative z-10 flex-1 p-6 md:p-8 overflow-y-auto max-h-screen">
        {/* Top Utility Bar: Cmd+K, Sound Toggle & Signed-in User */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={() => setCmdOpen(true)}
            className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-lg bg-black/45 hover:bg-black/65 border border-white/10 text-xs text-stone-300 transition"
          >
            <Search className="h-3.5 w-3.5 text-[#c9a96e]" />
            <span>Quick Jump</span>
            <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-[10px] text-stone-400">
              Ctrl+K
            </kbd>
          </button>

          <div className="flex items-center space-x-2">
            {signedInUser ? (
              <span className="px-3 py-1.5 rounded-lg bg-[#c9a96e]/15 border border-[#c9a96e]/35 text-xs text-[#dfd0b2]">
                {signedInUser.full_name} · {signedInUser.current_score} pts ({signedInUser.current_tier})
              </span>
            ) : (
              <button
                onClick={() => setShowSignIn(true)}
                className="luxury-gold-btn px-3.5 py-1.5 rounded-lg text-xs"
              >
                Client Sign In
              </button>
            )}
            <button
              onClick={() => setSoundEnabled((s) => !s)}
              title={soundEnabled ? "Mute priority alerts" : "Enable alert chime"}
              className="p-2 rounded-lg bg-black/45 border border-white/10 text-stone-300 hover:text-[#dfd0b2] transition"
            >
              {soundEnabled ? <Volume2 className="h-3.5 w-3.5 text-[#c9a96e]" /> : <VolumeX className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>

        {currentTab === "landing" && (
          <LandingShowcaseView
            stats={stats}
            onNavigate={handleTabChange}
            onOpenChatbot={handleOpenChatbot}
            onResidenceViewed={(name) => trackUserActivity("property_view", 6, { residence: name })}
            onLeadCreated={(newLead) => {
              setLeads((prev) => [newLead, ...prev]);
              setStats((prev) => ({
                ...prev,
                total_leads: prev.total_leads + 1,
                hot_leads: newLead.current_tier === "Hot" ? prev.hot_leads + 1 : prev.hot_leads,
                warm_leads: newLead.current_tier === "Warm" ? prev.warm_leads + 1 : prev.warm_leads,
              }));
              if (newLead.current_tier === "Hot") {
                showPriorityToast("Hot Client — Call & Meeting", `${newLead.full_name} scored ${newLead.current_score} pts`);
              }
            }}
          />
        )}

        {currentTab === "command" && (
          <CommandCenterView
            stats={stats}
            leads={leads}
            onSelectLead={(lead) => setSelectedLead(lead)}
            recentLiveEvent={recentLiveEvent}
            onLeadCreated={(newLead) => {
              setLeads((prev) => [newLead, ...prev]);
              setStats((prev) => ({
                ...prev,
                total_leads: prev.total_leads + 1,
                hot_leads: newLead.current_tier === "Hot" ? prev.hot_leads + 1 : prev.hot_leads,
                warm_leads: newLead.current_tier === "Warm" ? prev.warm_leads + 1 : prev.warm_leads,
              }));
              if (newLead.current_tier === "Hot") {
                showPriorityToast("Hot Client — Call & Meeting", `${newLead.full_name} scored ${newLead.current_score} pts`);
              }
            }}
          />
        )}

        {currentTab === "crm" && (
          <LeadsCRMView
            leads={leads}
            onSelectLead={(lead) => setSelectedLead(lead)}
            signedInUserId={signedInUser?.id}
          />
        )}

        {currentTab === "pipeline" && (
          <PipelineKanbanView
            leads={leads}
            onSelectLead={(lead) => setSelectedLead(lead)}
            onLeadStageChanged={(updated) => {
              setLeads((prev) =>
                prev.map((l) => (l.id === updated.id ? updated : l))
              );
            }}
          />
        )}

        {currentTab === "simulator" && <WhatIfSimulatorView />}

        {currentTab === "agent" && <AIAgentStudioView />}

        {currentTab === "compliance" && <ComplianceView />}
      </main>

      {/* Priority Buyer Toast */}
      {toast && (
        <div className="fixed top-6 right-6 z-50 max-w-sm rounded-xl bg-[#111114]/95 border border-[#c9a96e]/50 p-4 shadow-2xl animate-luxury-in">
          <p className="text-[11px] uppercase tracking-[0.16em] text-[#c9a96e] font-semibold">
            {toast.title}
          </p>
          <p className="text-xs text-[#f3efe7] mt-1">{toast.body}</p>
        </div>
      )}

      {/* Command Palette (Cmd/Ctrl+K) */}
      {cmdOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-24 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-[#111114] border border-white/15 shadow-2xl overflow-hidden">
            <div className="p-3 border-b border-white/10 flex items-center space-x-2">
              <Search className="h-4 w-4 text-[#c9a96e]" />
              <input
                autoFocus
                value={cmdQuery}
                onChange={(e) => setCmdQuery(e.target.value)}
                placeholder="Jump to view or search client..."
                className="flex-1 bg-transparent text-xs text-white outline-none placeholder-stone-500"
              />
              <button onClick={() => setCmdOpen(false)} className="text-stone-400 hover:text-white">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="max-h-72 overflow-y-auto p-2 space-y-1 text-xs">
              {navActions
                .filter((a) => a.label.toLowerCase().includes(cmdQuery.toLowerCase()))
                .map((a) => (
                  <button
                    key={a.id}
                    onClick={() => {
                      setCurrentTab(a.id);
                      setCmdOpen(false);
                      setCmdQuery("");
                    }}
                    className="w-full text-left px-3 py-2 rounded-lg text-stone-200 hover:bg-[#c9a96e]/15 hover:text-[#dfd0b2] transition"
                  >
                    {a.label}
                  </button>
                ))}
              {cmdQuery.trim().length > 1 &&
                leads
                  .filter((l) => l.full_name.toLowerCase().includes(cmdQuery.toLowerCase()))
                  .slice(0, 5)
                  .map((l) => (
                    <button
                      key={l.id}
                      onClick={() => {
                        setSelectedLead(l);
                        setCmdOpen(false);
                        setCmdQuery("");
                      }}
                      className="w-full text-left px-3 py-2 rounded-lg text-stone-300 hover:bg-white/5 flex justify-between"
                    >
                      <span>{l.full_name} · {l.city}</span>
                      <span className="text-[#c9a96e]">{l.current_score}</span>
                    </button>
                  ))}
            </div>
          </div>
        </div>
      )}

      {/* Lead Detail Drawer */}
      {selectedLead && (
        <LeadDrawer
          lead={selectedLead}
          onClose={() => setSelectedLead(null)}
          onLeadUpdated={(updated) => {
            setLeads((prev) =>
              prev.map((l) => (l.id === updated.id ? updated : l))
            );
            setSelectedLead(updated);
          }}
          onBriefZyra={(prompt) => {
            setSelectedLead(null);
            handleOpenChatbot(prompt);
          }}
        />
      )}

      {/* ZYRA Private Residence Advisor */}
      <GeminiChatbot
        activeView={currentTab}
        isOpen={isChatOpen}
        setIsOpen={setIsChatOpen}
        externalPrompt={chatExternalPrompt}
        onClearExternalPrompt={() => setChatExternalPrompt(null)}
        leadId={signedInUser?.id}
        onScoreUpdated={(score, tier) => {
          if (signedInUser) updateClientScoreInState(signedInUser.id, score, tier);
        }}
      />

      {/* Client Sign In Modal */}
      {showSignIn && (
        <SignInView
          onClose={() => setShowSignIn(false)}
          onSignedIn={(newLead) => {
            setSignedInUser(newLead);
            if (typeof window !== "undefined") {
              localStorage.setItem("aurelia_signed_in_client", JSON.stringify(newLead));
            }
            setLeads((prev) => [newLead, ...prev.filter((l) => l.id !== newLead.id)]);
            setStats((prev) => ({ ...prev, total_leads: prev.total_leads + 1 }));
            setShowSignIn(false);
            showPriorityToast("Welcome to Aurelia", `${newLead.full_name} added to Client Directory`);
          }}
        />
      )}
    </div>
  );
}
