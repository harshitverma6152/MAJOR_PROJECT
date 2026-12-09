import { NextRequest, NextResponse } from "next/server";
import {
  SEEDED_LEADS,
  scoreFromFeatures,
  handleZyraFallback,
  getUnmetDemandList,
} from "@/lib/netlifyFallback";

const BACKEND_BASE = process.env.BACKEND_URL || "http://127.0.0.1:8000";

async function tryProxy(req: NextRequest, pathStr: string) {
  // Only proxy when running locally or when BACKEND_URL is explicitly configured
  const host = req.headers.get("host") || "";
  const isLocal = host.includes("localhost") || host.includes("127.0.0.1");
  if (!isLocal && !process.env.BACKEND_URL) {
    return null;
  }
  try {
    const url = `${BACKEND_BASE}/api/v1/${pathStr}${req.nextUrl.search}`;
    const init: RequestInit = {
      method: req.method,
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(2500),
    };
    if (req.method !== "GET" && req.method !== "HEAD") {
      init.body = await req.clone().text();
    }
    const resp = await fetch(url, init);
    if (resp.ok || resp.status < 500) {
      const data = await resp.json();
      return NextResponse.json(data, { status: resp.status });
    }
  } catch {
    // Fall back to standalone Netlify handler
  }
  return null;
}

async function handleRequest(req: NextRequest, context: { params: { path: string[] } }) {
  const pathParts = context.params.path || [];
  const pathStr = pathParts.join("/");

  const proxied = await tryProxy(req, pathStr);
  if (proxied) return proxied;

  let body: any = {};
  if (req.method !== "GET" && req.method !== "HEAD") {
    try {
      body = await req.json();
    } catch {
      body = {};
    }
  }

  // Standalone Serverless Handlers (Netlify)
  if (pathStr === "leads" && req.method === "GET") {
    return NextResponse.json(SEEDED_LEADS);
  }
  if (pathStr === "leads" && req.method === "POST") {
    const newLead = {
      id: `lead-${Date.now()}`,
      lead_code: `AE-${Math.floor(20000 + Math.random() * 79999)}`,
      vertical: body.vertical || "real_estate",
      segment: body.segment || "Luxury Residential",
      full_name: body.full_name || "New Client",
      email: body.email || "client@privateclient.in",
      phone: body.phone || "+91 98XXX XX000",
      city: body.city || "Mumbai",
      city_tier: body.city_tier || "Tier 1",
      occupation: body.occupation || "",
      budget_min: Number(body.budget_min || 0),
      budget_max: Number(body.budget_max || 0),
      budget_readiness: body.budget_readiness || "ready",
      purchase_timeframe: body.purchase_timeframe || "immediate",
      source_channel: body.source_channel || "Website",
      website: body.website || null,
      views_count: Number(body.views_count || 0),
      pipeline_stage: body.pipeline_stage || "New",
      current_score: Number(body.current_score || 0),
      current_tier: body.current_tier || "Cold",
      last_activity_at: new Date().toISOString(),
      created_at: new Date().toISOString(),
    };
    SEEDED_LEADS.unshift(newLead);
    return NextResponse.json(newLead, { status: 201 });
  }
  if (pathStr === "leads/summary/kpis") {
    const hot = SEEDED_LEADS.filter((l) => l.current_tier === "Hot").length;
    const warm = SEEDED_LEADS.filter((l) => l.current_tier === "Warm").length;
    const won = SEEDED_LEADS.filter((l) => l.pipeline_stage === "Won").length;
    const avg = Math.round((SEEDED_LEADS.reduce((s, l) => s + l.current_score, 0) / SEEDED_LEADS.length) * 10) / 10;
    return NextResponse.json({
      total_leads: SEEDED_LEADS.length,
      hot_leads: hot,
      warm_leads: warm,
      won_leads: won,
      avg_score: avg,
      conversion_rate: Math.round((won / SEEDED_LEADS.length) * 1000) / 10,
      revenue_at_risk: "₹14.2 Cr",
    });
  }
  if (pathStr === "leads/queue/priority") {
    const ranked = [...SEEDED_LEADS]
      .slice(0, 12)
      .map((l) => ({
        ...l,
        priority: Math.round((0.6 * l.current_score + 22) * 10) / 10,
        sla_minutes: l.current_tier === "Hot" ? 15 : 60,
        next_best_action: l.current_tier === "Hot" ? "Immediate private advisor call" : "Send curated residence dossier",
      }));
    return NextResponse.json(ranked);
  }
  if (pathStr.startsWith("leads/") && req.method === "GET") {
    const id = pathParts[1];
    const lead = SEEDED_LEADS.find((l) => l.id === id) || SEEDED_LEADS[0];
    return NextResponse.json({
      ...lead,
      score_history: [
        { score: Math.max(10, lead.current_score - 16), tier: "Cool", calculated_at: lead.created_at },
        { score: Math.max(20, lead.current_score - 6), tier: "Warm", calculated_at: lead.last_activity_at },
        { score: lead.current_score, tier: lead.current_tier, calculated_at: lead.last_activity_at },
      ],
      recent_events: [
        { id: "ev-1", event_type: "emi_calc", timestamp: lead.last_activity_at },
        { id: "ev-2", event_type: "property_view", timestamp: lead.created_at },
      ],
      latest_score: {
        shap_top_drivers: [
          { feature: "EMI & Financing Calculations", impact: 14.5, direction: "positive", explanation: "Active affordability modeling" },
          { feature: "Private Viewing Request", impact: 12.0, direction: "positive", explanation: "Requested weekend tour" },
          { feature: "Recency Decay", impact: -3.2, direction: "negative", explanation: "Days since last interaction" },
        ],
      },
    });
  }
  if (pathStr.startsWith("leads/") && req.method === "PATCH") {
    const id = pathParts[1];
    const lead = SEEDED_LEADS.find((l) => l.id === id) || SEEDED_LEADS[0];
    return NextResponse.json({ ...lead, pipeline_stage: body.pipeline_stage || lead.pipeline_stage });
  }
  if (pathStr === "scores/score" || pathStr === "scores/what-if") {
    return NextResponse.json(scoreFromFeatures(body));
  }
  if (pathStr === "chatbot/ask") {
    const res: any = handleZyraFallback(body.message || "");
    // Multi-key Gemini polish/answer when GEMINI_API_KEYS or GEMINI_API_KEY is configured
    const rawKeys = [process.env.GEMINI_API_KEYS || "", process.env.GEMINI_API_KEY || ""]
      .join(",")
      .split(",")
      .map((k) => k.trim())
      .filter(Boolean);

    const portfolioFacts =
      "Aurelia Private Estates (LeadPulse AI) Portfolio: " +
      "1) The Aurelia Twilight Villa (Malabar Hill, Mumbai) ₹18.50 Cr, 6 beds, 9,400 sq.ft, ₹19,681/sq.ft, Contractor: Pallonji & Sons. " +
      "2) Sovereign Skyline Penthouse (Worli Sea Face, Mumbai) ₹24.00 Cr, 5 beds, 7,800 sq.ft, ₹30,769/sq.ft, Contractor: L&T Realty. " +
      "3) Villa Azure (Assagao Ridge, Goa) ₹14.25 Cr, 5 beds, 8,100 sq.ft, ₹17,593/sq.ft, Contractor: Konkan Heritage Builders. " +
      "4) Edelweiss Chalet (Mashobra Crest, Shimla) ₹11.80 Cr, 4 beds, 6,200 sq.ft, ₹19,032/sq.ft, Contractor: Himalayan Timber Works. " +
      "5) Solstice Mansion (DLF Camellias, Gurugram) ₹21.40 Cr, 6 beds, 10,200 sq.ft, ₹20,980/sq.ft, Contractor: Tata Projects. " +
      "6) The Belvedere (Sadashivanagar, Bengaluru) ₹16.10 Cr, 5 beds, 7,450 sq.ft, ₹21,611/sq.ft, Contractor: Prestige Group. " +
      "Plus 100 global & Indian estates across Delhi, Hyderabad, Pune, Jaipur, Udaipur, Dubai, London, Singapore, New York, Paris, Zurich, Tokyo, Sydney, Monaco, Beverly Hills. " +
      "LeadPulse Scoring: <=69 Cold, 70-79 Warm, 80+ Hot (Arrange Call & Meeting).";

    const sysPrompt = res.is_open_question
      ? `You are ZYRA, a warm, human private residence advisor for Aurelia Private Estates (LeadPulse AI). Answer the user's question directly and naturally in 2-4 sentences (same language: English or Hinglish) using these verified facts:\n${portfolioFacts}\nNever invent prices or predict future market prices. No emojis.`
      : `You are ZYRA, a warm, human private residence advisor for Aurelia Private Estates. Rewrite the factual draft below naturally in 2-4 conversational sentences (same language: English or Hinglish), keeping every number, price, city, and distance EXACT. No emojis.`;

    const contents: any[] = [];
    if (Array.isArray(body.history)) {
      for (const h of body.history.slice(-6)) {
        if (h?.content) {
          contents.push({ role: h.role === "user" ? "user" : "model", parts: [{ text: String(h.content) }] });
        }
      }
    }
    contents.push({
      role: "user",
      parts: [{ text: res.is_open_question ? String(body.message || "") : `Client asked: ${body.message}\nVerified facts: ${res.reply}` }],
    });

    if (rawKeys.length > 0 && !res.compliance_blocked && !res.handoff) {
      for (const apiKey of rawKeys) {
        try {
          const gResp = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              signal: AbortSignal.timeout(6000),
              body: JSON.stringify({
                system_instruction: { parts: [{ text: sysPrompt }] },
                contents,
                generationConfig: { temperature: 0.45, maxOutputTokens: 320 },
              }),
            }
          );
          if (gResp.ok) {
            const gData = await gResp.json();
            const txt = gData?.candidates?.[0]?.content?.parts?.map((p: any) => p.text || "").join("").trim();
            if (txt) {
              res.reply = txt;
              res.offline_mode = false;
              res.model = "gemini";
              break;
            }
          }
        } catch {}
      }
    }
    const openaiKey = (process.env.OPENAI_API_KEY || "").trim();
    if (res.offline_mode && openaiKey && !res.compliance_blocked && !res.handoff) {
      try {
        const oaResp = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: { Authorization: `Bearer ${openaiKey}`, "Content-Type": "application/json" },
          signal: AbortSignal.timeout(5000),
          body: JSON.stringify({
            model: "gpt-4o-mini",
            messages: [
              { role: "system", content: "You are ZYRA, a warm, human private residence advisor for Aurelia Private Estates. Rewrite the factual draft in 2-4 natural sentences keeping every number, price, city, and distance exact. No emojis." },
              { role: "user", content: `User: ${body.message}\nDraft: ${res.reply}` },
            ],
            temperature: 0.45,
            max_tokens: 300,
          }),
        });
        if (oaResp.ok) {
          const oaData = await oaResp.json();
          const txt = oaData?.choices?.[0]?.message?.content?.trim();
          if (txt) {
            res.reply = txt;
            res.offline_mode = false;
            res.model = "openai";
          }
        }
      } catch {}
    }
    let updated_score: number | null = null;
    let updated_tier: string | null = null;
    if (body.lead_id) {
      const lead = SEEDED_LEADS.find((l) => l.id === body.lead_id);
      if (lead) {
        lead.current_score = Math.min(99, Math.round((lead.current_score + 6) * 10) / 10);
        lead.current_tier = lead.current_score >= 80 ? "Hot" : lead.current_score >= 70 ? "Warm" : lead.current_score >= 25 ? "Cool" : "Cold";
        lead.last_activity_at = new Date().toISOString();
        updated_score = lead.current_score;
        updated_tier = lead.current_tier;
      }
    }
    return NextResponse.json({ ...res, updated_score, updated_tier });
  }
  if (pathStr === "events" && req.method === "POST") {
    const lead = SEEDED_LEADS.find((l) => l.id === body.lead_id);
    const weight = Number(body.intent_weight || 4);
    if (lead) {
      lead.current_score = Math.min(99, Math.round((lead.current_score + weight) * 10) / 10);
      lead.current_tier = lead.current_score >= 80 ? "Hot" : lead.current_score >= 70 ? "Warm" : lead.current_score >= 25 ? "Cool" : "Cold";
      lead.last_activity_at = new Date().toISOString();
      return NextResponse.json({
        id: `ev-${Date.now()}`,
        lead_id: lead.id,
        event_type: body.event_type || "page_view",
        new_score: lead.current_score,
        new_tier: lead.current_tier,
      }, { status: 201 });
    }
    return NextResponse.json({ id: `ev-${Date.now()}`, event_type: body.event_type || "page_view" }, { status: 201 });
  }
  if (pathStr === "events/simulate-one") {
    const lead = SEEDED_LEADS[Math.floor(Math.random() * 20)];
    return NextResponse.json({
      lead_id: lead.id,
      lead_name: lead.full_name,
      event_type: "emi_calc",
      new_score: Math.min(99, lead.current_score + 6),
      new_tier: "Hot",
    });
  }
  if (pathStr === "agent/crew-run") {
    const name = body.client_name || "Aarav Mehta";
    const loc = body.locality || "Malabar Hill, Mumbai";
    return NextResponse.json({
      client_name: name,
      locality: loc,
      trace: [
        { agent: "Scout", role: "Intent & Scoring", action: `Evaluated ${name}'s signals -> Score 87.4 (Hot Tier)`, duration_ms: 42, status: "completed" },
        { agent: "Concierge", role: "Client Engagement", action: `Drafted tailored reply for ${loc}`, duration_ms: 112, status: "completed" },
        { agent: "Match", role: "Residence Matching", action: `Matched The Aurelia Twilight Villa (${loc}, 94% match)`, duration_ms: 61, status: "completed" },
        { agent: "Compliance", role: "Guardrail & PII Shield", action: "Verified RERA-compliant wording & masked PII", duration_ms: 28, status: "completed" },
        { agent: "Scheduler", role: "Private Viewing", action: `Reserved Saturday 11:30 AM tour (Ref: VW-4092)`, duration_ms: 49, status: "completed" },
      ],
      confirmation: { reference: "VW-4092", residence: "The Aurelia Twilight Villa", slot: "Saturday, 11:30 AM IST", advisor: "Senior Private Advisor" },
    });
  }
  if (pathStr === "agent/compliance-test") {
    const text = (body.text || "").trim();
    const blocked = /(guarantee|20%|assured|risk free|double your money)/i.test(text);
    return NextResponse.json({
      blocked,
      flags: blocked ? ["unverified_return_guarantee"] : [],
      original: text,
      rewritten: blocked
        ? "Property values depend on market conditions and cannot be guaranteed. I can share verified historical benchmarks and arrange a consultation."
        : text,
    });
  }
  if (pathStr === "agent/audit") {
    return NextResponse.json([
      { id: "aud-1", agent: "Scout", action: "intent_scored", compliance_passed: true, summary: "Scored AE-10000 Aarav Mehta at 82.0 (Hot Tier)." },
      { id: "aud-2", agent: "Compliance", action: "pii_redacted", compliance_passed: true, summary: "Masked phone (+91 98XXX XX100) before logging." },
      { id: "aud-3", agent: "Scheduler", action: "site_visit_scheduled", compliance_passed: true, summary: "Booked Malabar Hill private tour (Ref: VW-4092)." },
    ]);
  }
  if (pathStr === "analytics/channel-roi") {
    return NextResponse.json([
      { channel: "Referral Network", leads: 1200, conversion_rate: 22.1, cac: "₹310", roi: "780%" },
      { channel: "WhatsApp Outreach", leads: 2400, conversion_rate: 18.5, cac: "₹650", roi: "580%" },
      { channel: "Organic Search", leads: 3100, conversion_rate: 14.8, cac: "₹420", roi: "620%" },
      { channel: "Google Ads", leads: 4200, conversion_rate: 11.2, cac: "₹1,450", roi: "340%" },
      { channel: "Meta (IG/FB)", leads: 5600, conversion_rate: 8.4, cac: "₹1,180", roi: "290%" },
    ]);
  }
  if (pathStr === "analytics/unmet-demand") {
    return NextResponse.json(getUnmetDemandList());
  }

  return NextResponse.json({ detail: "Not found" }, { status: 404 });
}

export const GET = handleRequest;
export const POST = handleRequest;
export const PATCH = handleRequest;
