import React from "react";
import {
  Activity,
  Users,
  GitPullRequest,
  Bot,
  Sliders,
  ShieldCheck,
  Home,
  MessageSquare,
} from "lucide-react";

interface SidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  onOpenChatbot: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  setCurrentTab,
  onOpenChatbot,
}) => {
  const navItems = [
    { id: "landing", label: "Residences", icon: Home },
    { id: "command", label: "Overview", icon: Activity },
    { id: "crm", label: "Client Directory", icon: Users },
    { id: "pipeline", label: "Acquisition", icon: GitPullRequest },
    { id: "agent", label: "Concierge Studio", icon: Bot },
    { id: "simulator", label: "Intent Simulator", icon: Sliders },
    { id: "compliance", label: "Compliance", icon: ShieldCheck },
  ];

  return (
    <aside className="w-64 shrink-0 bg-[#0d0d10]/90 backdrop-blur-xl border-r border-white/10 flex flex-col justify-between p-6 min-h-screen relative z-20">
      <div>
        <button
          onClick={() => setCurrentTab("landing")}
          className="w-full text-left flex items-center space-x-3 pb-6 border-b border-white/10"
        >
          <div className="h-9 w-9 rounded-lg border border-[#c9a96e]/50 bg-[#c9a96e]/10 flex items-center justify-center font-serif-luxury text-lg font-semibold text-[#dfd0b2]">
            A
          </div>
          <div>
            <span className="font-serif-luxury font-semibold text-xl tracking-tight text-[#f3efe7] block leading-none">
              Aurelia
            </span>
            <span className="text-[10px] uppercase tracking-[0.2em] text-[#c9a96e] mt-1 block">
              Private Estates
            </span>
          </div>
        </button>

        <nav className="space-y-1 mt-6">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setCurrentTab(item.id)}
                className={`w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-lg text-sm transition-colors ${
                  isActive
                    ? "bg-[#c9a96e]/15 text-[#f3efe7] font-medium border border-[#c9a96e]/30"
                    : "text-stone-400 hover:text-stone-200 hover:bg-white/5"
                }`}
              >
                <Icon
                  className={`h-4 w-4 ${
                    isActive ? "text-[#c9a96e]" : "text-stone-500"
                  }`}
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <button
          onClick={onOpenChatbot}
          className="mt-6 w-full flex items-center justify-center space-x-2 px-3.5 py-2.5 rounded-lg text-xs font-medium bg-white/5 hover:bg-[#c9a96e]/15 text-[#dfd0b2] border border-white/10 hover:border-[#c9a96e]/40 transition"
        >
          <MessageSquare className="h-3.5 w-3.5 text-[#c9a96e]" />
          <span>Consult ZYRA</span>
        </button>
      </div>

      <div className="pt-4 border-t border-white/10">
        <div className="flex items-center space-x-3 px-1 py-1">
          <div className="h-8 w-8 rounded-full bg-[#c9a96e]/20 border border-[#c9a96e]/40 flex items-center justify-center font-serif-luxury font-semibold text-[#dfd0b2] text-xs">
            AE
          </div>
          <div className="overflow-hidden">
            <p className="text-xs font-medium text-stone-200 truncate">
              Managing Partner
            </p>
            <p className="text-[11px] text-stone-500 truncate">
              Private Client Office
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
};
