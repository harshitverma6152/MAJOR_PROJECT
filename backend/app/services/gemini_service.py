import logging
from typing import List, Dict, Optional
import httpx
from app.core.config import settings

logger = logging.getLogger("leadpulse.gemini")

GEMINI_MODELS = [
    "gemini-2.5-flash",
    "gemini-2.0-flash",
    "gemini-1.5-flash",
]

PROJECT_SYSTEM_PROMPT = """You are ZYRA, a composed, articulate private real estate and client intelligence advisor for Aurelia Estates.

Speak like a knowledgeable human advisor: warm, concise, natural, and understated. Never use emojis, exclamation-heavy hype, robotic filler ("Certainly!", "As an AI..."), or unnecessary markdown clutter. Keep responses brief (2-4 sentences unless the user asks for detail).

What you know about this project:
- Brand & Purpose: Aurelia Private Estates (LeadPulse AI) — a luxury residential portfolio and predictive buyer intent engine.
- Featured Residences:
  1. The Aurelia Twilight Villa (Malabar Hill, Mumbai) — ₹18.50 Cr, 6 suites, 9,400 sq.ft.
  2. Sovereign Skyline Penthouse (Worli Sea Face, Mumbai) — ₹24.00 Cr, 5 suites, 7,800 sq.ft.
  3. Villa Azure Coastal Sanctuary (Assagao Ridge, Goa) — ₹14.25 Cr, 5 suites, 8,100 sq.ft.
  4. Edelweiss Timber & Glass Chalet (Mashobra Crest, Shimla) — ₹11.80 Cr, 4 suites, 6,200 sq.ft.
  5. Solstice Monolith Mansion (DLF Camellias Enclave, Gurugram) — ₹21.40 Cr, 6 suites, 10,200 sq.ft.
  6. The Belvedere Marble Residence (Sadashivanagar, Bengaluru) — ₹16.10 Cr, 5 suites, 7,450 sq.ft.
- Language Support: Reply in natural English by default. If the user writes in Hinglish (e.g. "kya", "hai", "batao", "mein", "kitna"), reply warmly in clear, polite Hinglish.
- Platform Capabilities:
  - Estate Showcase: Curated residences with private viewing inquiry.
  - Executive Command: Live client activity stream, portfolio KPIs, and regional demand.
  - Private Client CRM & Acquisition Pipeline: Client directory and stage tracking (New, Contacted, Qualified, Visit Scheduled, Negotiation, Won).
  - What-If Simulator: Behavioral intent scoring (0-100) using property views, dwell time, EMI calculator usage, brochure downloads, site-visit clicks, and inactivity decay, with SHAP driver explanations. Tiers: Hot (80+), Warm (50-79), Cool (25-49), Cold (<25).
  - Model Lab & Trust Compliance: Model accuracy/drift monitoring and regulatory guardrails (no guaranteed-return claims, PII protection).
- Architecture: Single-entry Next.js web application served at http://localhost:3000 backed by FastAPI, async SQLite/PostgreSQL, and WebSocket live updates.

Handling Uncertainty:
- If the user asks something you cannot verify from the project data—such as future property price appreciation, legal or tax advice, unrecorded client details, or general trivia unrelated to the project—do not guess or fabricate an answer.
- State plainly and politely that you cannot confirm it with certainty, and offer to connect them with a senior advisor or help with verified estate and platform details.
"""


async def ask_gemini(
    message: str,
    history: Optional[List[Dict[str, str]]] = None,
    live_context: Optional[str] = None,
) -> Dict[str, str]:
    """Query the Gemini REST API using the configured GEMINI_API_KEY."""
    api_key = (settings.GEMINI_API_KEY or "").strip()
    if not api_key:
        return {
            "reply": _human_fallback_reply(message, live_context),
            "provider": "zyra",
            "model": "advisor",
        }

    system_text = PROJECT_SYSTEM_PROMPT
    if live_context:
        system_text += f"\n\nCurrent Portfolio Snapshot:\n{live_context}"

    contents = []
    if history:
        for turn in history[-10:]:
            role = "user" if turn.get("role") == "user" else "model"
            text = (turn.get("content") or "").strip()
            if text:
                contents.append({"role": role, "parts": [{"text": text}]})

    contents.append({"role": "user", "parts": [{"text": message}]})

    payload = {
        "system_instruction": {"parts": [{"text": system_text}]},
        "contents": contents,
        "generationConfig": {
            "temperature": 0.5,
            "maxOutputTokens": 500,
        },
    }

    async with httpx.AsyncClient(timeout=8.0) as client:
        for model in GEMINI_MODELS:
            url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"
            try:
                resp = await client.post(url, json=payload)
                if resp.status_code == 200:
                    data = resp.json()
                    candidates = data.get("candidates") or []
                    if candidates:
                        parts = candidates[0].get("content", {}).get("parts", [])
                        text = "".join(p.get("text", "") for p in parts).strip()
                        if text:
                            return {
                                "reply": text,
                                "provider": "zyra",
                                "model": "gemini",
                            }
                else:
                    logger.warning("Gemini model %s returned %s: %s", model, resp.status_code, resp.text[:200])
            except Exception as exc:
                logger.warning("Gemini request failed for %s: %s", model, exc)

    return {
        "reply": _human_fallback_reply(message, live_context),
        "provider": "zyra",
        "model": "advisor",
    }


def _human_fallback_reply(message: str, live_context: Optional[str]) -> str:
    q = message.lower().strip()
    is_hinglish = any(w in q.split() for w in ["hai", "kya", "mein", "batao", "chahiye", "kitna", "kaun", "dikhao", "samjhao"])

    if any(k in q for k in ["hi", "hello", "hey", "good morning", "good evening", "good day", "namaste"]):
        return "Namaste. Main ZYRA hoon, aapki private residence advisor. Aaj main aapki kya madad kar sakti hoon?" if is_hinglish else "Good day. I am ZYRA, your private residence advisor. How may I assist you?"

    if any(k in q for k in ["score", "shap", "tier", "hot", "warm", "simulator", "what-if", "intent"]):
        if is_hinglish:
            return (
                "Buyer intent 0 se 100 ke beech score hota hai — property views, EMI calculator use, brochure downloads, "
                "aur site-visit clicks ke basis par. 80+ score Hot (Priority Buyer) aur 50–79 Warm hota hai."
            )
        return (
            "Client intent is scored from 0 to 100 based on engagement such as property views, time spent on listings, "
            "EMI calculations, brochure downloads, and site-visit requests. Scores of 80 and above are classified as Hot, "
            "50 to 79 as Warm, and you can test any combination in the Intent Simulator."
        )

    if any(k in q for k in ["property", "house", "villa", "penthouse", "estate", "price", "portfolio", "residence", "home", "mumbai", "worli", "malabar", "goa"]):
        if is_hinglish:
            return (
                "Mumbai mein humare paas Malabar Hill mein The Aurelia Twilight Villa (₹18.50 Cr) aur Worli Sea Face mein "
                "Sovereign Skyline Penthouse (₹24.00 Cr) hai. Goa, Shimla, Gurugram aur Bengaluru mein bhi curated estates hain."
            )
        return (
            "Our current portfolio includes six residences: The Aurelia Twilight Villa in Malabar Hill (₹18.50 Cr), "
            "Sovereign Skyline Penthouse in Worli (₹24.00 Cr), Villa Azure in Goa (₹14.25 Cr), Edelweiss Chalet in Shimla (₹11.80 Cr), "
            "Solstice Mansion in Gurugram (₹21.40 Cr), and The Belvedere in Bengaluru (₹16.10 Cr)."
        )

    if any(k in q for k in ["tech", "stack", "backend", "frontend", "api", "database", "url", "architecture"]):
        return (
            "The platform runs as a unified web application on port 3000 using Next.js, backed by a FastAPI service "
            "with SQLite/PostgreSQL storage and WebSocket updates for live client activity."
        )

    if any(k in q for k in ["lead", "kpi", "count", "how many", "stats", "pipeline", "summary"]):
        if live_context:
            return f"Here is where the portfolio currently stands: {live_context}."
        return "You can review all active client mandates and stage counts in the Executive Command and Acquisition Pipeline views."

    return (
        "I cannot answer that with certainty, as it falls outside the verified estate and platform records I have on hand. "
        "I can help with our six residences, buyer intent scoring, pipeline status, or connect you with a senior advisor."
    )
