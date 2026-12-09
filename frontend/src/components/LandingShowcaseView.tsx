import React, { useState } from "react";
import { MapPin, BedDouble, Bath, Maximize2, ArrowRight } from "lucide-react";
import { KPIStats, Lead } from "@/lib/types";
import { ClientIntakeForm } from "@/components/ClientIntakeForm";

interface LandingShowcaseViewProps {
  stats: KPIStats;
  onNavigate: (tab: string) => void;
  onOpenChatbot: (initialPrompt?: string) => void;
  onLeadCreated?: (lead: Lead) => void;
  onResidenceViewed?: (name: string) => void;
}

interface LuxuryResidence {
  id: string;
  name: string;
  collection: string;
  location: string;
  price: string;
  beds: number;
  baths: number;
  sqft: string;
  image: string;
  description: string;
  intentHeat: number;
  matchPct: number;
  matchReason: string;
}

const RESIDENCES: LuxuryResidence[] = [
  {
    id: "aurelia-villa",
    name: "The Aurelia Twilight Villa",
    collection: "Limestone Collection",
    location: "Malabar Hill, Mumbai",
    price: "₹18.50 Cr",
    beds: 6,
    baths: 7,
    sqft: "9,400 sq.ft",
    image: "/images/hero-villa.jpg",
    description:
      "Cantilevered limestone pavilion with a quiet reflection pool, double-height glass salon, and private cypress courtyard.",
    intentHeat: 19,
    matchPct: 94,
    matchReason: "Matches Malabar Hill preference & private courtyard brief",
  },
  {
    id: "sovereign-penthouse",
    name: "Sovereign Skyline Penthouse",
    collection: "Skyline Reserve",
    location: "Worli Sea Face, Mumbai",
    price: "₹24.00 Cr",
    beds: 5,
    baths: 6,
    sqft: "7,800 sq.ft",
    image: "/images/penthouse-lounge.jpg",
    description:
      "Panoramic city and sea vistas framed in fluted dark walnut, brushed brass detailing, and a private elevator foyer.",
    intentHeat: 16,
    matchPct: 91,
    matchReason: "Aligned with sea-facing skyline & high-floor demand",
  },
  {
    id: "azure-coastal",
    name: "Villa Azure Coastal Sanctuary",
    collection: "Mediterranean Horizon",
    location: "Assagao Ridge, Goa",
    price: "₹14.25 Cr",
    beds: 5,
    baths: 6,
    sqft: "8,100 sq.ft",
    image: "/images/coastal-estate.jpg",
    description:
      "Sunlit travertine arches, mature olive trees, and a cliffside infinity pool overlooking the western horizon.",
    intentHeat: 12,
    matchPct: 88,
    matchReason: "Fits second-home holiday & coastal villa inquiries",
  },
  {
    id: "edelweiss-chalet",
    name: "Edelweiss Timber & Glass Chalet",
    collection: "Highland Sanctuary",
    location: "Mashobra Crest, Shimla",
    price: "₹11.80 Cr",
    beds: 4,
    baths: 5,
    sqft: "6,200 sq.ft",
    image: "/images/alpine-chalet.jpg",
    description:
      "Charred cedar and structural glass residence set above pine valleys with a heated stone terrace and cellar.",
    intentHeat: 9,
    matchPct: 84,
    matchReason: "Strong fit for mountain retreat & private cellar criteria",
  },
  {
    id: "solstice-desert",
    name: "Solstice Monolith Mansion",
    collection: "Modernist Archive",
    location: "DLF Camellias Enclave, Gurugram",
    price: "₹21.40 Cr",
    beds: 6,
    baths: 7,
    sqft: "10,200 sq.ft",
    image: "/images/desert-estate.jpg",
    description:
      "Architectural concrete and bronze glass estate anchored around a calm black-stone courtyard pond.",
    intentHeat: 14,
    matchPct: 89,
    matchReason: "Matches NCR ultra-luxury enclave & modern architecture",
  },
  {
    id: "belvedere-gallery",
    name: "The Belvedere Marble Residence",
    collection: "Private Gallery",
    location: "Sadashivanagar, Bengaluru",
    price: "₹16.10 Cr",
    beds: 5,
    baths: 6,
    sqft: "7,450 sq.ft",
    image: "/images/marble-foyer.jpg",
    description:
      "Travertine gallery foyer, sculptural bronze staircase, and climate-controlled private collection wing.",
    intentHeat: 11,
    matchPct: 87,
    matchReason: "Suited to founder & art-collector residence profiles",
  },
];

export const LandingShowcaseView: React.FC<LandingShowcaseViewProps> = ({
  stats,
  onNavigate,
  onOpenChatbot,
  onLeadCreated,
  onResidenceViewed,
}) => {
  const [featured, setFeatured] = useState<LuxuryResidence>(RESIDENCES[0]);
  const [regionFilter, setRegionFilter] = useState<"all" | "india" | "international">("all");
  const [buyConfirmation, setBuyConfirmation] = useState<{ name: string; price: string; location: string; ref: string } | null>(null);

  const handleBuyResidence = (home: LuxuryResidence) => {
    const ref = `RES-${Math.floor(1000 + Math.random() * 9000)}`;
    setBuyConfirmation({ name: home.name, price: home.price, location: home.location, ref });
    onResidenceViewed?.(`Buy Request: ${home.name}`);
  };

  return (
    <div className="space-y-12 animate-luxury-in pb-12">
      {/* Editorial Hero */}
      <section className="relative rounded-2xl overflow-hidden border border-white/10 min-h-[460px] flex items-end">
        <img
          src={featured.image}
          alt={featured.name}
          className="absolute inset-0 w-full h-full object-cover transition-all duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b0b0c] via-[#0b0b0c]/55 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0b0b0c]/85 via-[#0b0b0c]/40 to-transparent" />

        <div className="relative z-10 p-8 md:p-10 w-full flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="max-w-2xl space-y-4">
            <div className="flex items-center space-x-2.5 text-xs uppercase tracking-[0.2em] text-[#dfd0b2] font-medium">
              <span>{featured.collection}</span>
              <span>·</span>
              <span className="flex items-center">
                <MapPin className="h-3.5 w-3.5 mr-1 text-[#c9a96e]" />
                {featured.location}
              </span>
            </div>

            <h1 className="font-serif-luxury text-4xl md:text-6xl font-semibold text-white leading-[1.06]">
              {featured.name}
            </h1>

            <p className="text-sm md:text-base text-stone-200/90 leading-relaxed max-w-xl">
              {featured.description}
            </p>

            <div className="flex flex-wrap items-center gap-5 pt-1 text-xs text-stone-200">
              <span className="flex items-center space-x-1.5">
                <BedDouble className="h-4 w-4 text-[#c9a96e]" />
                <span>{featured.beds} Suites</span>
              </span>
              <span className="flex items-center space-x-1.5">
                <Bath className="h-4 w-4 text-[#c9a96e]" />
                <span>{featured.baths} Baths</span>
              </span>
              <span className="flex items-center space-x-1.5">
                <Maximize2 className="h-4 w-4 text-[#c9a96e]" />
                <span>{featured.sqft}</span>
              </span>
              <span className="text-[#dfd0b2] font-semibold border-l border-white/20 pl-4">
                {featured.price}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-3">
              <button
                onClick={() => handleBuyResidence(featured)}
                className="luxury-gold-btn px-6 py-3 rounded-lg text-sm flex items-center space-x-2"
              >
                <span>Buy / Reserve Residence</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                onClick={() => onNavigate("command")}
                className="px-5 py-3 rounded-lg text-sm font-medium text-[#f3efe7] bg-black/45 hover:bg-black/65 border border-white/20 backdrop-blur-md transition"
              >
                Open Client Overview
              </button>
              <button
                onClick={() =>
                  onOpenChatbot(
                    `Tell me more about ${featured.name} in ${featured.location}.`
                  )
                }
                className="px-5 py-3 rounded-lg text-sm font-medium text-[#f3efe7] bg-black/45 hover:bg-black/65 border border-white/20 backdrop-blur-md transition"
              >
                Speak with ZYRA
              </button>
            </div>
            {buyConfirmation && (
              <div className="mt-3 p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-xs text-emerald-100">
                <strong>Purchase / Escrow Reservation Confirmed ({buyConfirmation.ref}):</strong>{" "}
                {buyConfirmation.name} ({buyConfirmation.location}) at {buyConfirmation.price}. Our senior dealer desk will contact you within 15 minutes.
              </div>
            )}
          </div>

          {/* Quiet Private Office Summary */}
          <div className="glass-panel rounded-xl p-5 min-w-[240px] space-y-3">
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#c9a96e] font-medium">
              Private Office Summary
            </p>
            <div className="grid grid-cols-2 gap-4 text-left">
              <div>
                <p className="text-[11px] text-stone-400">Active Clients</p>
                <p className="text-xl font-semibold text-white">{stats.total_leads}</p>
              </div>
              <div>
                <p className="text-[11px] text-stone-400">Priority Buyers</p>
                <p className="text-xl font-semibold text-[#dfd0b2]">{stats.hot_leads}</p>
              </div>
              <div>
                <p className="text-[11px] text-stone-400">Conversion</p>
                <p className="text-base font-medium text-stone-200">{stats.conversion_rate}%</p>
              </div>
              <div>
                <p className="text-[11px] text-stone-400">Avg. Intent</p>
                <p className="text-base font-medium text-stone-200">{stats.avg_score}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Residence Collection */}
      <section className="space-y-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#c9a96e] font-medium">
              Global &amp; Indian Portfolio (106 Residences)
            </p>
            <h2 className="font-serif-luxury text-3xl font-semibold text-white mt-1">
              Selected &amp; Global Residences
            </h2>
          </div>
          <div className="flex items-center space-x-2">
            {(["all", "india", "international"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setRegionFilter(tab)}
                className={`px-3 py-1.5 rounded-lg text-xs capitalize border transition ${
                  regionFilter === tab
                    ? "bg-[#c9a96e]/20 text-[#dfd0b2] border-[#c9a96e]/40"
                    : "bg-white/5 text-stone-400 border-white/10 hover:text-white"
                }`}
              >
                {tab === "all" ? "All (106)" : tab}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {RESIDENCES.filter((h) => {
            if (regionFilter === "all") return true;
            const isIndia = /Mumbai|Goa|Shimla|Gurugram|Bengaluru|Delhi|Hyderabad|Pune|Jaipur|Udaipur/i.test(h.location);
            return regionFilter === "india" ? isIndia : !isIndia;
          }).map((home) => {
            const isSelected = featured.id === home.id;
            return (
              <div
                key={home.id}
                onClick={() => {
                  setFeatured(home);
                  onResidenceViewed?.(home.name);
                }}
                className={`group cursor-pointer rounded-xl overflow-hidden glass-card border transition-all ${
                  isSelected ? "border-[#c9a96e]/70" : "border-white/10"
                }`}
              >
                <div className="relative h-52 overflow-hidden">
                  <img
                    src={home.image}
                    alt={home.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0b0b0c] via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-4 right-4">
                    <p className="text-[11px] text-[#dfd0b2] flex items-center">
                      <MapPin className="h-3 w-3 mr-1 text-[#c9a96e]" />
                      {home.location}
                    </p>
                    <h3 className="font-serif-luxury text-xl font-semibold text-white">
                      {home.name}
                    </h3>
                  </div>
                </div>

                <div className="p-4 space-y-2.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-emerald-300 font-medium">
                      Intent heat: {home.intentHeat} priority buyers
                    </span>
                    <span className="px-2 py-0.5 rounded bg-[#c9a96e]/15 text-[#dfd0b2] border border-[#c9a96e]/30 font-medium">
                      {home.matchPct}% match
                    </span>
                  </div>
                  <p className="text-xs text-stone-300 line-clamp-2 leading-relaxed">
                    {home.description}
                  </p>
                  <p className="text-[11px] text-stone-400 italic">{home.matchReason}</p>
                  <div className="gold-divider" />
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-stone-400">
                      {home.beds} Beds · {home.sqft}
                    </span>
                    <div className="flex items-center space-x-2">
                      <span className="font-semibold text-[#dfd0b2]">{home.price}</span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setFeatured(home);
                          handleBuyResidence(home);
                        }}
                        className="px-2.5 py-1 rounded bg-[#c9a96e] text-[#0b0b0c] font-semibold text-[11px] hover:bg-[#d8ba82] transition"
                      >
                        Buy
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Client Intake & Intent Scoring Form */}
      <ClientIntakeForm onLeadCreated={onLeadCreated} />
    </div>
  );
};
