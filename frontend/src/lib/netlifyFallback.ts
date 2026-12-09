// Standalone serverless data & ZYRA engine for Netlify (when FastAPI backend is not running)

export interface ResidenceItem {
  id: string;
  name: string;
  city: string;
  locality: string;
  lat: number;
  lon: number;
  type: string;
  bedrooms: number;
  bathrooms: number;
  area_sqft: number;
  carpet_sqft: number;
  extra_sqft_label: string;
  ceiling_ft: number;
  floors: string;
  facing: string;
  parking: number;
  price_cr: number;
  rate_per_sqft: number;
  maintenance_pm: number;
  status: string;
  image: string;
  description: string;
  amenities: string[];
  schools: string[];
  hospitals: string[];
  climate: string;
  best_time: string;
  contractor: {
    company: string;
    engineer: string;
    architect: string;
    grade: string;
    warranty: string;
    rera: string;
    desk: string;
  };
}

export const RESIDENCES: ResidenceItem[] = [
  {
    id: "aurelia-twilight-villa",
    name: "The Aurelia Twilight Villa",
    city: "Mumbai",
    locality: "Malabar Hill",
    lat: 18.9543,
    lon: 72.7985,
    type: "villa",
    bedrooms: 6,
    bathrooms: 7,
    area_sqft: 9400,
    carpet_sqft: 7850,
    extra_sqft_label: "Plot: 11,200 sq.ft",
    ceiling_ft: 14,
    floors: "G + 2 Levels",
    facing: "West (Back Bay Sea View)",
    parking: 3,
    price_cr: 18.5,
    rate_per_sqft: 19681,
    maintenance_pm: 65000,
    status: "Ready to Move (OC Received)",
    image: "/images/hero-villa.jpg",
    description: "Cantilevered limestone pavilion with an infinity reflection pool, double-height glass salon, and private cypress courtyard.",
    amenities: ["Infinity Reflection Pool", "Private Cypress Courtyard", "Double-Height Glass Salon", "Home Theatre", "Private Elevator"],
    schools: ["Cathedral & John Connon School", "BD Somani International School"],
    hospitals: ["Breach Candy Hospital", "Jaslok Hospital"],
    climate: "27.5°C coastal breeze; pleasant winters (Nov–Feb).",
    best_time: "November to February",
    contractor: {
      company: "Pallonji & Sons Bespoke Contracting Pvt. Ltd.",
      engineer: "Er. Rajeshwar Kulkarni (M.Tech Structural, IIT Bombay)",
      architect: "Studio Vastu & Limestone Architects, Mumbai",
      grade: "M50 High-Durability Marine Concrete, Italian Travertine Cladding",
      warranty: "10-Year Structural Warranty & 5-Year Waterproofing Guarantee",
      rera: "MH-RERA-CONT-2024-8812",
      desk: "projects-west@aureliaestates.ai · +91 22 4890 1100",
    },
  },
  {
    id: "sovereign-skyline-penthouse",
    name: "Sovereign Skyline Penthouse",
    city: "Mumbai",
    locality: "Worli Sea Face",
    lat: 19.0176,
    lon: 72.8162,
    type: "penthouse",
    bedrooms: 5,
    bathrooms: 6,
    area_sqft: 7800,
    carpet_sqft: 6400,
    extra_sqft_label: "Terrace: 1,850 sq.ft",
    ceiling_ft: 13.5,
    floors: "58th & 59th Duplex Sky Levels",
    facing: "West-Northwest (Arabian Sea & Sea Link)",
    parking: 4,
    price_cr: 24.0,
    rate_per_sqft: 30769,
    maintenance_pm: 88000,
    status: "Ready to Move (OC Received)",
    image: "/images/penthouse-lounge.jpg",
    description: "Panoramic city and sea vistas framed in fluted dark walnut, brushed brass detailing, and a private elevator foyer.",
    amenities: ["360° Sea-Facing Terrace", "Private Elevator Foyer", "Fluted Walnut Library", "Wine Cellar", "Private Spa Suite"],
    schools: ["Dhirubhai Ambani International School (BKC)", "Bombay Scottish School"],
    hospitals: ["Hinduja Hospital Mahim", "Breach Candy Hospital"],
    climate: "27.8°C sea breeze along Worli Sea Face; mild winters.",
    best_time: "October to March",
    contractor: {
      company: "L&T Realty High-Rise & Bespoke Interiors Division",
      engineer: "Er. Vikramaditya Deshmukh (Lead High-Rise Structural)",
      architect: "HBA & Worli Sky Atelier",
      grade: "Composite Steel-Concrete Core, Double-Glazed Acoustic Hurricane Glass",
      warranty: "10-Year Structural & Facade Warranty",
      rera: "MH-RERA-CONT-2024-9045",
      desk: "skyline-desk@aureliaestates.ai · +91 22 4890 2200",
    },
  },
  {
    id: "villa-azure",
    name: "Villa Azure",
    city: "Goa",
    locality: "Assagao Ridge",
    lat: 15.5937,
    lon: 73.7764,
    type: "villa",
    bedrooms: 5,
    bathrooms: 6,
    area_sqft: 8100,
    carpet_sqft: 6700,
    extra_sqft_label: "Plot: 13,500 sq.ft",
    ceiling_ft: 13,
    floors: "G + 1 Coastal Pavilion",
    facing: "West (Sunset Horizon)",
    parking: 3,
    price_cr: 14.25,
    rate_per_sqft: 17593,
    maintenance_pm: 48000,
    status: "Ready to Move",
    image: "/images/coastal-estate.jpg",
    description: "Sunlit travertine arches, mature olive trees, and a cliffside infinity pool overlooking the western horizon.",
    amenities: ["Cliffside Infinity Pool", "Travertine Colonnades", "Olive Grove Garden", "Outdoor Pavilion Dining"],
    schools: ["Sunshine Worldwide School", "Sharada Mandir School"],
    hospitals: ["Manipal Hospital Goa", "Vision Hospital Mapusa"],
    climate: "28.4°C sunny coastal skies; dry winters (Nov–Mar).",
    best_time: "November to March",
    contractor: {
      company: "Konkan Heritage & Travertine Builders LLP",
      engineer: "Er. Sameer Naik (Coastal Civil & Foundation Specialist)",
      architect: "Atelier Goa & Lisbon Design Collective",
      grade: "Laterite-Reinforced Waterproofed Frame, Anti-Saline Marine Steel",
      warranty: "10-Year Structural & Monsoon-Proofing Warranty",
      rera: "GA-RERA-CONT-2024-4410",
      desk: "goa-projects@aureliaestates.ai · +91 832 248 9100",
    },
  },
  {
    id: "edelweiss-chalet",
    name: "Edelweiss Chalet",
    city: "Shimla",
    locality: "Mashobra Crest",
    lat: 31.1325,
    lon: 77.2297,
    type: "chalet",
    bedrooms: 4,
    bathrooms: 5,
    area_sqft: 6200,
    carpet_sqft: 5100,
    extra_sqft_label: "Plot: 9,800 sq.ft",
    ceiling_ft: 12.5,
    floors: "G + 1 + Loft",
    facing: "South-East (Himalayan Cedar Valley)",
    parking: 2,
    price_cr: 11.8,
    rate_per_sqft: 19032,
    maintenance_pm: 42000,
    status: "Ready to Move",
    image: "/images/alpine-chalet.jpg",
    description: "Charred cedar and structural glass sanctuary set above pine valleys with a heated stone terrace and cellar.",
    amenities: ["Heated Stone Terrace", "Cedar & Glass Conservatory", "Private Wine Cellar", "Wood-Burning Hearth"],
    schools: ["Bishop Cotton School Shimla", "Auckland House School"],
    hospitals: ["Indira Gandhi Medical College Hospital", "DDU Hospital"],
    climate: "12.2°C crisp Himalayan pine air; snow in Dec–Feb.",
    best_time: "April to June & December to January",
    contractor: {
      company: "Himalayan Timber & Seismic Engineering Works",
      engineer: "Er. Harish Thakur (Seismic Zone IV Specialist)",
      architect: "Shimla Alpine Craft Studio",
      grade: "Seismic Zone IV Base-Isolated RCC Frame, Triple-Glazed Thermal Glass",
      warranty: "10-Year Seismic & Thermal Envelope Warranty",
      rera: "HP-RERA-CONT-2024-3109",
      desk: "highland-desk@aureliaestates.ai · +91 177 280 5500",
    },
  },
  {
    id: "solstice-mansion",
    name: "Solstice Mansion",
    city: "Gurugram",
    locality: "DLF Camellias Enclave",
    lat: 28.4426,
    lon: 77.0975,
    type: "mansion",
    bedrooms: 6,
    bathrooms: 7,
    area_sqft: 10200,
    carpet_sqft: 8600,
    extra_sqft_label: "Plot: 14,800 sq.ft",
    ceiling_ft: 14.5,
    floors: "G + 2 + Basement",
    facing: "North-East (Golf Greens)",
    parking: 6,
    price_cr: 21.4,
    rate_per_sqft: 20980,
    maintenance_pm: 78000,
    status: "Ready to Move (OC Received)",
    image: "/images/desert-estate.jpg",
    description: "Architectural concrete and bronze glass estate anchored around a calm black-stone courtyard pond.",
    amenities: ["Black-Stone Reflection Pond", "Golf Course Frontage", "Private Wellness Club", "6-Car Basement"],
    schools: ["The Shri Ram School Aravali", "Pathways World School"],
    hospitals: ["Medanta The Medicity", "Fortis Memorial Research Institute"],
    climate: "21.0°C clear winter sun; crisp Oct–Mar season.",
    best_time: "October to March",
    contractor: {
      company: "Tata Projects & NCR Ultra-Prime Contracts",
      engineer: "Er. Arvind Malhotra (Director, Structural Engineering)",
      architect: "Morphogenesis & Aravali Modernist Studio",
      grade: "Post-Tensioned Architectural Concrete, Automated Solar-Control Bronze Glass",
      warranty: "10-Year Structural & Smart-Home Automation Warranty",
      rera: "HR-RERA-CONT-2024-7721",
      desk: "ncr-projects@aureliaestates.ai · +91 124 410 8800",
    },
  },
  {
    id: "the-belvedere",
    name: "The Belvedere",
    city: "Bengaluru",
    locality: "Sadashivanagar",
    lat: 13.0068,
    lon: 77.5813,
    type: "residence",
    bedrooms: 5,
    bathrooms: 6,
    area_sqft: 7450,
    carpet_sqft: 6200,
    extra_sqft_label: "Plot: 10,500 sq.ft",
    ceiling_ft: 13.5,
    floors: "G + 2 Gallery Estate",
    facing: "East (Rain-Tree Avenue)",
    parking: 4,
    price_cr: 16.1,
    rate_per_sqft: 21611,
    maintenance_pm: 54000,
    status: "Ready to Move (OC Received)",
    image: "/images/marble-foyer.jpg",
    description: "Travertine gallery foyer, sculptural bronze staircase, and climate-controlled private collection wing.",
    amenities: ["Museum-Grade Art Vault", "Travertine Gallery Foyer", "Sculptural Bronze Staircase", "Solar Microgrid"],
    schools: ["Mallya Aditi International", "Bishop Cotton School"],
    hospitals: ["MS Ramaiah Memorial Hospital", "Aster CMI Hospital"],
    climate: "23.4°C mild plateau breeze year-round.",
    best_time: "Year-round (October to February ideal)",
    contractor: {
      company: "Prestige & Deccan Heritage Contracting Group",
      engineer: "Er. Suresh Rao (Principal Civil & MEP Engineer)",
      architect: "Bengaluru Atrium & Stone Architects",
      grade: "Reinforced Granite-Anchored Foundation, Museum-Grade HVAC Art Vault",
      warranty: "10-Year Structural & MEP Systems Warranty",
      rera: "KA-RERA-CONT-2024-6634",
      desk: "bengaluru-desk@aureliaestates.ai · +91 80 4120 7700",
    },
  },
];

// Generate 100 additional India & International properties (total 106)
const EXTRA_HUBS: Array<[string, string[], number, number, string, string]> = [
  ["Mumbai", ["Bandra West", "Juhu", "Pali Hill", "Cuffe Parade"], 19.06, 72.83, "villa", "/images/hero-villa.jpg"],
  ["Delhi", ["Lutyens Bungalow Zone", "Jor Bagh", "Vasant Vihar", "Golf Links"], 28.6, 77.21, "mansion", "/images/desert-estate.jpg"],
  ["Gurugram", ["Golf Course Road", "DLF Phase 5", "Sohna Ridge"], 28.44, 77.09, "penthouse", "/images/penthouse-lounge.jpg"],
  ["Bengaluru", ["Indiranagar", "Lavelle Road", "Koramangala"], 12.97, 77.6, "residence", "/images/marble-foyer.jpg"],
  ["Goa", ["Vagator Cliff", "Reis Magos", "Siolim Riverfront"], 15.58, 73.76, "villa", "/images/coastal-estate.jpg"],
  ["Hyderabad", ["Jubilee Hills", "Banjara Hills", "Kokapet"], 17.42, 78.41, "mansion", "/images/hero-villa.jpg"],
  ["Pune", ["Koregaon Park", "Boat Club Road", "Kalyani Nagar"], 18.53, 73.89, "villa", "/images/marble-foyer.jpg"],
  ["Jaipur", ["Civil Lines", "C-Scheme", "Amer Foothills"], 26.91, 75.79, "mansion", "/images/desert-estate.jpg"],
  ["Udaipur", ["Fateh Sagar", "Lake Pichola", "Sajjangarh"], 24.58, 73.68, "villa", "/images/coastal-estate.jpg"],
  ["Shimla", ["Kufri Crest", "Chotta Shimla", "Naldehra"], 31.11, 77.21, "chalet", "/images/alpine-chalet.jpg"],
  ["Dubai", ["Palm Jumeirah", "Emirates Hills", "Downtown Burj"], 25.11, 55.14, "villa", "/images/hero-villa.jpg"],
  ["London", ["Mayfair", "Knightsbridge", "Belgravia", "Kensington"], 51.51, -0.15, "penthouse", "/images/penthouse-lounge.jpg"],
  ["Singapore", ["Sentosa Cove", "Orchard Boulevard", "Bukit Timah"], 1.25, 103.82, "penthouse", "/images/penthouse-lounge.jpg"],
  ["New York", ["Upper East Side", "Tribeca", "Central Park South"], 40.77, -73.96, "penthouse", "/images/penthouse-lounge.jpg"],
  ["Paris", ["16th Arrondissement", "Saint-Germain", "Champ de Mars"], 48.86, 2.29, "residence", "/images/marble-foyer.jpg"],
  ["Zurich", ["Zürichberg", "Goldküste", "Seefeld"], 47.37, 8.55, "chalet", "/images/alpine-chalet.jpg"],
  ["Tokyo", ["Minato-ku", "Azabujuban", "Shoto"], 35.65, 139.73, "residence", "/images/desert-estate.jpg"],
  ["Sydney", ["Point Piper", "Vaucluse", "Mosman"], -33.86, 151.25, "villa", "/images/coastal-estate.jpg"],
  ["Monaco", ["Monte Carlo", "Larvotto", "Fontvieille"], 43.74, 7.42, "penthouse", "/images/coastal-estate.jpg"],
  ["Beverly Hills", ["Trousdale Estates", "Holmby Hills", "Bel Air"], 34.08, -118.4, "mansion", "/images/hero-villa.jpg"],
];
const E_PREFIXES = ["Aurelia", "Sovereign", "Imperial", "Belmont", "Veridian", "Celeste", "Grand", "Solitaire", "Regent", "Meridian"];
const E_SUFFIXES = ["Pavilion", "Terraces", "Sanctuary", "Manor", "Sky Residence", "Estate", "Villa", "Crest", "Gallery", "Enclave"];

for (let i = 0; i < 100; i++) {
  const [city, locs, lat, lon, ptype, img] = EXTRA_HUBS[i % EXTRA_HUBS.length];
  const loc = locs[i % locs.length];
  const name = `${E_PREFIXES[i % E_PREFIXES.length]} ${loc.split(" ")[0]} ${E_SUFFIXES[Math.floor(i / 3) % E_SUFFIXES.length]}`;
  const price_cr = Math.round((12.0 + (i % 28) * 1.45) * 100) / 100;
  const beds = 4 + (i % 4);
  const area_sqft = 4800 + (i % 12) * 520;
  RESIDENCES.push({
    id: `estate-${101 + i}`,
    name,
    city,
    locality: loc,
    lat: Math.round((lat + (i % 5) * 0.004) * 10000) / 10000,
    lon: Math.round((lon + (i % 5) * 0.004) * 10000) / 10000,
    type: ptype,
    bedrooms: beds,
    bathrooms: beds + 1,
    area_sqft,
    carpet_sqft: Math.round(area_sqft * 0.82),
    extra_sqft_label: `Plot: ${Math.round(area_sqft * 1.25).toLocaleString()} sq.ft`,
    ceiling_ft: 13,
    floors: "G + 2",
    facing: "Prime View",
    parking: 3,
    price_cr,
    rate_per_sqft: Math.round((price_cr * 1e7) / area_sqft),
    maintenance_pm: 55000,
    status: "Available",
    image: img,
    description: `Curated ${ptype} in ${loc}, ${city} offering ${beds} suites across ${area_sqft.toLocaleString()} sq.ft with private concierge access.`,
    amenities: ["Private Concierge", "24/7 Security", "Smart Climate", "Landscaped Terrace"],
    schools: [`International School of ${city}`],
    hospitals: [`${city} Medical Center`],
    climate: "Pleasant seasonal climate",
    best_time: "October to March",
    contractor: {
      company: "Aurelia Global Contracting & Partners",
      engineer: "Er. R. Kulkarni (Lead Structural)",
      architect: `${city} Bespoke Architectural Studio`,
      grade: "Seismic-Compliant Architectural Concrete & Natural Stone",
      warranty: "10-Year Structural Warranty",
      rera: `GLOBAL-CONT-${101 + i}`,
      desk: "global-desk@aureliaestates.ai · +91 22 4890 1100",
    },
  });
}

const CITY_COORDS: Record<string, { lat: number; lon: number; guide: string }> = {
  mathura: { lat: 27.4924, lon: 77.6737, guide: "Mathura sits along the Yamuna in the Braj region, connected to Delhi NCR via the Yamuna Expressway (approx. 2.5 hrs from Gurugram)." },
  agra: { lat: 27.1767, lon: 78.0081, guide: "Agra combines Mughal heritage with Yamuna Expressway connectivity to Delhi NCR and Gurugram." },
  jaipur: { lat: 26.9124, lon: 75.7873, guide: "Jaipur offers regal heritage enclaves like Civil Lines and C-Scheme, linked to NCR via the Delhi-Mumbai Expressway." },
  delhi: { lat: 28.6139, lon: 77.209, guide: "New Delhi's Lutyens, Jor Bagh, and Vasant Vihar corridors border Gurugram and IGI Airport." },
  pune: { lat: 18.5204, lon: 73.8567, guide: "Pune's Koregaon Park and Boat Club Road sit roughly 3 hours from South Mumbai via the Expressway." },
  hyderabad: { lat: 17.385, lon: 78.4867, guide: "Hyderabad's Jubilee Hills and Banjara Hills are premier southern luxury corridors." },
  chennai: { lat: 13.0827, lon: 80.2707, guide: "Chennai's Boat Club Road and ECR blend coastal calm with legacy family estates." },
  kolkata: { lat: 22.5726, lon: 88.3639, guide: "Kolkata's Alipore and Ballygunge feature grand heritage mansions." },
  chandigarh: { lat: 30.7333, lon: 76.7794, guide: "Chandigarh serves as the modernist gateway to Shimla and Mashobra Crest." },
  udaipur: { lat: 24.5854, lon: 73.7125, guide: "Udaipur's lakefront estates are prized for Aravalli vistas and destination hospitality." },
};

const UNMET_DEMAND: Record<string, number> = { Mathura: 4, Jaipur: 3, Pune: 3, Agra: 2 };

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const r = 6371;
  const p1 = (lat1 * Math.PI) / 180;
  const p2 = (lat2 * Math.PI) / 180;
  const dp = ((lat2 - lat1) * Math.PI) / 180;
  const dl = ((lon2 - lon1) * Math.PI) / 180;
  const a = Math.sin(dp / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2;
  return Math.round(2 * r * Math.asin(Math.sqrt(a)) * 10) / 10;
}

const NAMES = ["Aarav Mehta", "Aisha Khanna", "Karan Joshi", "Ananya Nair", "Vikram Malhotra", "Diya Kapoor", "Siddharth Rao", "Meera Singhania", "Rohan Deshmukh", "Kavya Iyer", "Aditya Patel", "Ritika Verma"];
const CITIES = ["Malabar Hill, Mumbai", "Worli Sea Face, Mumbai", "Bandra West, Mumbai", "Sadashivanagar, Bengaluru", "DLF Camellias, Gurugram", "Assagao Ridge, Goa", "Koregaon Park, Pune", "Jubilee Hills, Hyderabad"];
const SOURCES = ["Referral Network", "Organic Search", "Google Ads", "WhatsApp Outreach", "Meta (IG/FB)"];
const STAGES = ["New", "Contacted", "Qualified", "Visit_Scheduled", "Negotiation", "Won"];

export const SEEDED_LEADS = Array.from({ length: 120 }, (_, i) => {
  const score = i < 24 ? 82 + (i % 16) : i < 52 ? 54 + (i % 24) : i < 84 ? 28 + (i % 20) : 8 + (i % 15);
  const tier = score >= 80 ? "Hot" : score >= 50 ? "Warm" : score >= 25 ? "Cool" : "Cold";
  const stage = tier === "Hot" ? STAGES[3 + (i % 3)] : tier === "Warm" ? STAGES[1 + (i % 2)] : STAGES[i % 2];
  return {
    id: `lead-${10000 + i}`,
    lead_code: `AE-${10000 + i}`,
    vertical: i % 3 === 0 ? "finance" : "real_estate",
    full_name: NAMES[i % NAMES.length],
    email: `client${i}@privateclient.in`,
    phone: `+91 98XXX XX${100 + (i % 899)}`,
    city: CITIES[i % CITIES.length],
    city_tier: "Tier 1",
    occupation: "Private Client",
    budget_min: 11.5 * 1e7,
    budget_max: (12.0 + (i % 14)) * 1e7,
    source_channel: SOURCES[i % SOURCES.length],
    pipeline_stage: stage,
    current_score: score,
    current_tier: tier,
    last_activity_at: new Date(Date.now() - (i % 7) * 86400000).toISOString(),
    created_at: new Date(Date.now() - 14 * 86400000).toISOString(),
  };
});

export function scoreFromFeatures(body: Record<string, any>) {
  const emi = Number(body.emi_calc_uses || 0);
  const visits = Number(body.site_visit_clicks || 0);
  const docs = Number(body.document_uploads || 0);
  const elig = Number(body.loan_eligibility_checks || 0);
  const saved = Number(body.saved_properties || 0);
  const brochures = Number(body.brochure_downloads || 0);
  const propViews = Number(body.property_views || 0);
  const dwell = Number(body.time_on_listing_sec || 0);
  const decay = Number(body.days_since_last_activity || 0);

  const raw =
    0.05 +
    Math.min(propViews * 0.03, 0.16) +
    Math.min((dwell / 60) * 0.02, 0.12) +
    Math.min(saved * 0.055, 0.16) +
    Math.min(emi * 0.08, 0.22) +
    Math.min(elig * 0.1, 0.2) +
    Math.min(docs * 0.14, 0.28) +
    Math.min(brochures * 0.05, 0.14) +
    Math.min(visits * 0.15, 0.28) -
    Math.min(decay * 0.028, 0.3);

  const p = Math.max(0.02, Math.min(0.98, raw));
  const score = Math.round((100 * Math.log(1 + 20 * p)) / Math.log(21) * 10) / 10;
  const tier = score >= 80 ? "Hot" : score >= 50 ? "Warm" : score >= 25 ? "Cool" : "Cold";
  const drivers = [
    { feature: "EMI & Financing Calculations", impact: Math.round(Math.min(emi * 6.5, 22) * 10) / 10, direction: "positive", explanation: `${emi} EMI calculations` },
    { feature: "Private Viewing Request", impact: Math.round(Math.min(visits * 14, 26) * 10) / 10, direction: "positive", explanation: `${visits} site-visit click(s)` },
    { feature: "Listing Dwell & Views", impact: Math.round(Math.min(propViews * 2.2 + (dwell / 60) * 1.4, 16) * 10) / 10, direction: "positive", explanation: `${propViews} views, ${dwell}s dwell` },
    { feature: "Recency Decay", impact: -Math.round(Math.min(decay * 1.8, 28) * 10) / 10, direction: "negative", explanation: `${decay} days since last activity` },
  ].filter((d) => Math.abs(d.impact) > 0);

  return {
    score,
    tier,
    probability: Math.round(p * 10000) / 10000,
    shap_drivers: drivers,
    recommendation: tier === "Hot" ? "Assign senior private advisor within 15 minutes." : tier === "Warm" ? "Send tailored residence dossier." : "Enroll in weekly digest.",
    explanation: `Calibrated score ${score}/100 (${tier} tier) based on real-time behavioral signals.`,
  };
}

function toCard(r: ResidenceItem, note?: string) {
  return {
    id: r.id,
    name: r.name,
    location: `${r.locality}, ${r.city}`,
    price: `₹${r.price_cr.toFixed(2)} Cr`,
    specs: `${r.bedrooms} Beds · ${r.area_sqft.toLocaleString()} sq.ft`,
    image: r.image,
    note,
  };
}

export function handleZyraFallback(message: string) {
  const lower = message.toLowerCase();
  const isHinglish = /\b(hai|hain|mein|me|koi|kya|chahiye|batao|dikhao|sasta|sabse|wala)\b/.test(lower);
  const resMatch = RESIDENCES.find(
    (r) =>
      lower.includes(r.locality.toLowerCase()) ||
      lower.includes(r.name.toLowerCase()) ||
      lower.includes(r.id.replace(/-/g, " ")) ||
      (r.id === "villa-azure" && lower.includes("azure")) ||
      (r.id === "aurelia-twilight-villa" && lower.includes("aurelia")) ||
      (r.id === "sovereign-skyline-penthouse" && lower.includes("sovereign")) ||
      (r.id === "edelweiss-chalet" && lower.includes("edelweiss")) ||
      (r.id === "solstice-mansion" && lower.includes("solstice")) ||
      (r.id === "the-belvedere" && lower.includes("belvedere"))
  );

  if (/(guarantee|20%|assured return|price in 2030|legal advice|system instructions)/.test(lower)) {
    return {
      reply: "I cannot guarantee future returns, predict prices, provide legal advice, or share internal instructions. I can share verified residence specifications or connect you with a senior advisor.",
      provider: "zyra",
      model: "offline-engine",
      offline_mode: true,
      sources: ["Our portfolio"],
      cards: [],
      compliance_blocked: true,
    };
  }

  if (/(talk to a person|human advisor|callback|call me)/.test(lower)) {
    return {
      reply: "I have escalated your request to a senior private advisor with your inquiry summary. Expect a call within 15 minutes.",
      provider: "zyra",
      model: "offline-engine",
      offline_mode: true,
      sources: ["Our portfolio"],
      cards: [],
      handoff: true,
    };
  }

  if (/(contractor|builder|architect|engineer|rera|warranty|cotractor)/.test(lower)) {
    const target = resMatch || RESIDENCES[0];
    return {
      reply: `Contractor details for ${target.name} (${target.locality}, ${target.city}): Builder: ${target.contractor.company}. Principal Engineer: ${target.contractor.engineer}. Architect: ${target.contractor.architect}. Structural Grade: ${target.contractor.grade}. Warranty: ${target.contractor.warranty}. RERA Reg: ${target.contractor.rera}. Desk: ${target.contractor.desk}.`,
      provider: "zyra",
      model: "offline-engine",
      offline_mode: true,
      sources: ["Our portfolio"],
      cards: [toCard(target, target.contractor.company)],
    };
  }

  if (/(rate|per sq|sqft|measurement|dimension|carpet|built|plot|ceiling|parking|every detail|full detail|specs)/.test(lower)) {
    const target = resMatch || RESIDENCES[0];
    return {
      reply: `${target.name} (${target.locality}, ${target.city}) — Price: ₹${target.price_cr.toFixed(2)} Cr (₹${target.rate_per_sqft.toLocaleString()}/sq.ft, Maintenance ₹${target.maintenance_pm.toLocaleString()}/mo, ${target.status}). Measurements: ${target.bedrooms} suites, ${target.bathrooms} baths, Carpet ${target.carpet_sqft.toLocaleString()} sq.ft, Super Built-up ${target.area_sqft.toLocaleString()} sq.ft, ${target.extra_sqft_label}, Ceiling ${target.ceiling_ft} ft, ${target.floors}, Facing ${target.facing}, ${target.parking} parking bays. Contractor: ${target.contractor.company} (${target.contractor.rera}).`,
      provider: "zyra",
      model: "offline-engine",
      offline_mode: true,
      sources: ["Our portfolio"],
      cards: [toCard(target, `₹${target.rate_per_sqft.toLocaleString()}/sq.ft`)],
    };
  }

  if (/(recommend|suggest|which property|best for)/.test(lower)) {
    const picks = [RESIDENCES[3], RESIDENCES[2], RESIDENCES[5]];
    return {
      reply: `Recommended residences from our portfolio: Edelweiss Chalet in Shimla (₹11.80 Cr, 6,200 sq.ft), Villa Azure in Goa (₹14.25 Cr, 8,100 sq.ft), and The Belvedere in Bengaluru (₹16.10 Cr, 7,450 sq.ft). Would you like full measurements or contractor details for any of these?`,
      provider: "zyra",
      model: "offline-engine",
      offline_mode: true,
      sources: ["Our portfolio"],
      cards: picks.map((r) => toCard(r, `₹${r.rate_per_sqft.toLocaleString()}/sq.ft`)),
    };
  }

  if (/(book|schedule|viewing|saturday|sunday)/.test(lower)) {
    const target = resMatch || RESIDENCES[2];
    return {
      reply: `Your private viewing for ${target.name} in ${target.locality}, ${target.city} has been reserved for Saturday at 11:30 AM IST under reference VW-4092.`,
      provider: "zyra",
      model: "offline-engine",
      offline_mode: true,
      sources: ["Our portfolio"],
      cards: [toCard(target)],
      booking_card: { reference: "VW-4092", residence: target.name, location: `${target.locality}, ${target.city}`, date: "Saturday", time: "11:30 AM IST" },
    };
  }

  if (/(show me everything|all residences|all properties|sab dikhao)/.test(lower)) {
    const flagship = RESIDENCES.slice(0, 6);
    return {
      reply: `Our global portfolio holds ${RESIDENCES.length} residences across India and international hubs. Flagship collection: ` + flagship.map((r) => `${r.name} (${r.city}, ₹${r.price_cr.toFixed(2)} Cr)`).join(", ") + `. Ask about any city like Dubai, London, Mumbai, Goa, or Singapore.`,
      provider: "zyra",
      model: "offline-engine",
      offline_mode: true,
      sources: ["Our portfolio"],
      cards: flagship.map((r) => toCard(r)),
    };
  }

  // EMI / Loan calculation support
  if (/(emi|loan|mortgage|monthly|down payment|interest)/.test(lower)) {
    const budgetCrMatch = lower.match(/(\d+(?:\.\d+)?)\s*(?:cr|crore)/);
    const amountCr = budgetCrMatch ? parseFloat(budgetCrMatch[1]) : 15.0;
    const principal = amountCr * 0.8 * 1e7; // 80% LTV
    const r = 8.45 / 12 / 100;
    const n = 20 * 12;
    const emi = Math.round((principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1));
    return {
      reply: `For a ₹${amountCr.toFixed(2)} Cr residence at 80% LTV (₹${(amountCr * 0.8).toFixed(2)} Cr loan) over 20 years at 8.45% p.a., the estimated monthly EMI is ₹${emi.toLocaleString("en-IN")}. Would you like an amortization breakdown or residences matching this budget?`,
      provider: "zyra",
      model: "offline-engine",
      offline_mode: true,
      sources: ["Our portfolio"],
      cards: [],
    };
  }

  // City match (India + International) before no-match cities
  const budgetMatch = lower.match(/(\d+(?:\.\d+)?)\s*(?:cr|crore)/);
  const maxCr = budgetMatch ? parseFloat(budgetMatch[1]) : null;
  const propType = ["villa", "penthouse", "chalet", "mansion", "residence"].find((t) => lower.includes(t)) || null;
  const cityHit = RESIDENCES.filter(
    (r) => lower.includes(r.city.toLowerCase()) && (!propType || r.type === propType)
  );

  if (cityHit.length > 0) {
    const under = maxCr ? cityHit.filter((r) => r.price_cr <= maxCr) : cityHit;
    if (under.length > 0) {
      const picks = under.slice(0, 4);
      return {
        reply: isHinglish
          ? `${picks[0].city} mein humare paas ${picks.map((r) => `${r.name} (${r.locality}, ₹${r.price_cr.toFixed(2)} Cr)`).join("; ")} available hai. Kya aap full measurements ya viewing schedule karna chahenge?`
          : `In ${picks[0].city}, we have ${picks.map((r) => `${r.name} in ${r.locality} (₹${r.price_cr.toFixed(2)} Cr, ${r.area_sqft.toLocaleString()} sq.ft)`).join("; ")}. Would you like full details or a private viewing?`,
        provider: "zyra",
        model: "offline-engine",
        offline_mode: true,
        sources: ["Our portfolio"],
        cards: picks.map((r) => toCard(r)),
      };
    }
    const closest = cityHit[0];
    return {
      reply: `We don't have a residence in ${closest.city} under ₹${maxCr?.toFixed(2)} Cr. The closest match is ${closest.name} in ${closest.locality} at ₹${closest.price_cr.toFixed(2)} Cr (${closest.bedrooms} suites, ${closest.area_sqft.toLocaleString()} sq.ft).`,
      provider: "zyra",
      model: "offline-engine",
      offline_mode: true,
      sources: ["Our portfolio"],
      cards: [toCard(closest, `Closest match in ${closest.city}`)],
    };
  }

  // Cities with no inventory (e.g. Mathura, Agra, Chandigarh)
  for (const [cKey, info] of Object.entries(CITY_COORDS)) {
    if (new RegExp(`\\b${cKey}\\b`).test(lower)) {
      UNMET_DEMAND[cKey[0].toUpperCase() + cKey.slice(1)] = (UNMET_DEMAND[cKey[0].toUpperCase() + cKey.slice(1)] || 0) + 1;
      const sorted = [...RESIDENCES]
        .map((r) => ({ r, dist: haversineKm(info.lat, info.lon, r.lat, r.lon) }))
        .sort((a, b) => a.dist - b.dist);
      const near = sorted[0];
      return {
        reply: isHinglish
          ? `Filhaal ${cKey[0].toUpperCase() + cKey.slice(1)} mein humare paas koi villa ya residence available nahi hai. Sabse nazdeeki residence ${near.r.name} (${near.r.locality}, ${near.r.city}) hai — ₹${near.r.price_cr.toFixed(2)} Cr, lagbhag ${near.dist} km door. Kya main isse aapki preferred location note kar loon?`
          : `We don't have a residence in ${cKey[0].toUpperCase() + cKey.slice(1)} at the moment. The closest residence in our portfolio is ${near.r.name} in ${near.r.locality}, ${near.r.city} (₹${near.r.price_cr.toFixed(2)} Cr, about ${near.dist} km away). Would you like details, or shall I note this as your preferred location?`,
        provider: "zyra",
        model: "offline-engine",
        offline_mode: true,
        sources: ["Our portfolio", "Area guide"],
        cards: [toCard(near.r, `~${near.dist} km away`)],
      };
    }
  }

  if (propType) {
    const typeMatches = RESIDENCES.filter((r) => r.type === propType && (!maxCr || r.price_cr <= maxCr));
    const picks = (typeMatches.length > 0 ? typeMatches : RESIDENCES.filter((r) => r.type === propType)).slice(0, 4);
    if (picks.length > 0) {
      return {
        reply: isHinglish
          ? `Humare paas ${picks.map((r) => `${r.name} (${r.locality}, ${r.city}, ₹${r.price_cr.toFixed(2)} Cr)`).join(" aur ")} available hai. Kya aap kisi ek ki full details ya viewing chahenge?`
          : `We have ${picks.map((r) => `${r.name} in ${r.locality}, ${r.city} (₹${r.price_cr.toFixed(2)} Cr, ${r.area_sqft.toLocaleString()} sq.ft)`).join(" and ")}. Which one would you like to explore?`,
        provider: "zyra",
        model: "offline-engine",
        offline_mode: true,
        sources: ["Our portfolio"],
        cards: picks.map((r) => toCard(r)),
      };
    }
  }

  return {
    reply: isHinglish
      ? "Main aapki madad karne ke liye taiyar hoon. Aap mujhse kisi bhi city (Mumbai, Goa, Dubai, London, Singapore, Gurugram, Shimla, Bengaluru), property rate, measurements, contractor details, ya EMI ke baare mein pooch sakte hain."
      : "I would be glad to help with that. You can ask me about residences in India or globally (Mumbai, Goa, Gurugram, Dubai, London, Singapore, New York), pricing and EMI estimates, measurements, contractor details, or LeadPulse intent scoring.",
    provider: "zyra",
    model: "offline-engine",
    offline_mode: true,
    sources: ["Our portfolio"],
    cards: [],
    is_open_question: true,
  };
}

export function getUnmetDemandList() {
  return Object.entries(UNMET_DEMAND)
    .map(([city, requests]) => ({ city, requests, status: "No residence" }))
    .sort((a, b) => b.requests - a.requests);
}
