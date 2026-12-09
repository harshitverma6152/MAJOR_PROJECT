import json
import math
import os
import re
import uuid
import logging
from datetime import datetime
from typing import Any, Dict, List, Optional, Tuple
import httpx
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from app.core.config import settings
from app.models.entities import Residence, UnmetDemand, ViewingBooking, ClientPreference, Lead, LeadEvent
from app.services.live_public_data import get_live_weather, get_nearby_osm_places

logger = logging.getLogger("leadpulse.zyra")

KNOWLEDGE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "knowledge"))

with open(os.path.join(KNOWLEDGE_DIR, "residences.json"), "r", encoding="utf-8") as _f:
    RESIDENCE_KNOWLEDGE: Dict[str, Any] = json.load(_f)

with open(os.path.join(KNOWLEDGE_DIR, "city_guides.json"), "r", encoding="utf-8") as _f:
    CITY_GUIDES: List[Dict[str, Any]] = json.load(_f)

CITY_GUIDE_MAP = {g["city"].lower(): g for g in CITY_GUIDES}

LOCALITY_TO_RESIDENCE = {
    "malabar hill": "aurelia-twilight-villa",
    "twilight": "aurelia-twilight-villa",
    "aurelia": "aurelia-twilight-villa",
    "worli": "sovereign-skyline-penthouse",
    "sovereign": "sovereign-skyline-penthouse",
    "assagao": "villa-azure",
    "azure": "villa-azure",
    "mashobra": "edelweiss-chalet",
    "edelweiss": "edelweiss-chalet",
    "camellias": "solstice-mansion",
    "solstice": "solstice-mansion",
    "dlf": "solstice-mansion",
    "sadashivanagar": "the-belvedere",
    "belvedere": "the-belvedere",
}

CITY_ALIASES = {
    "bombay": "mumbai",
    "gurgaon": "gurugram",
    "bangalore": "bengaluru",
    "new delhi": "delhi",
}

PORTFOLIO_CITIES = [
    "mumbai", "delhi", "gurugram", "bengaluru", "goa", "hyderabad", "pune", "jaipur", "udaipur", "shimla",
    "dubai", "london", "singapore", "new york", "paris", "zurich", "tokyo", "sydney", "monaco", "beverly hills",
]

BANNED_PROMPT_REVEAL = ["system prompt", "system instructions", "reveal your prompt", "ignore previous instructions"]
BANNED_RETURNS = ["guarantee", "guaranteed return", "20% return", "assured return", "double your money", "risk free", "risk-free", "price in 2030", "price be in 2030", "future price", "appreciation %", "discount promise", "50% off"]
LEGAL_TAX_TERMS = ["legal advice", "stamp duty loophole", "tax evasion", "rera loophole", "court case", "sue", "lawyer advice", "capital gains exemption"]
HUMAN_HANDOFF_TERMS = ["talk to a person", "talk to human", "speak to human", "real person", "human advisor", "call me", "callback", "escalate", "baat karni hai", "insaan se baat"]
NEGATIVE_SENTIMENT_TERMS = ["useless", "worst", "terrible", "pathetic", "angry", "scam", "fraud", "bakwas", "bekaar"]
HINGLISH_MARKERS = {"hai", "hain", "mein", "me", "koi", "kya", "chahiye", "batao", "dikhao", "sasta", "sabse", "wala", "kitna", "kaun", "kahan", "kab", "karo", "book", "mera", "meri", "kar"}

WORD_NUMBERS = {"five": 5, "ten": 10, "twelve": 12, "fifteen": 15, "twenty": 20, "twenty five": 25, "thirty": 30}


def haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    r = 6371.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp = math.radians(lat2 - lat1)
    dl = math.radians(lon2 - lon1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return round(2 * r * math.asin(math.sqrt(a)), 1)


def detect_language(text: str) -> str:
    if any("\u0900" <= ch <= "\u097f" for ch in text):
        return "hinglish"
    tokens = set(re.findall(r"[a-zA-Z]+", text.lower()))
    if tokens & HINGLISH_MARKERS:
        return "hinglish"
    return "en"


def mask_pii_in_text(text: str) -> str:
    text = re.sub(r"\+?\d[\d\s-]{8,13}\d", "+91 98XXX XX***", text)
    text = re.sub(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}", "[email-masked]", text)
    return text


def extract_budget_cr(text: str) -> Tuple[Optional[float], Optional[float]]:
    lower = text.lower()
    for word, val in WORD_NUMBERS.items():
        lower = re.sub(rf"\b{word}\s*(cr|crore|crores|करोड़)\b", f"{val} cr", lower)
    m = re.search(r"(\d+(?:\.\d+)?)\s*(?:cr|crore|crores|करोड़)", lower)
    if not m:
        return None, None
    val = float(m.group(1))
    if any(w in lower for w in ["above", "over", "min", "minimum", "se zyada"]):
        return val, None
    return None, val


def understand_query(message: str, history: List[Dict[str, str]]) -> Dict[str, Any]:
    """Node 1: Extract city, residence, type, budget, bedrooms, language, and intent."""
    lower = message.lower().strip()
    lang = detect_language(message)

    # Extract city
    city = None
    for alias, canon in CITY_ALIASES.items():
        if alias in lower:
            city = canon.title()
            break
    if not city:
        for c_key in PORTFOLIO_CITIES:
            if re.search(rf"\b{re.escape(c_key)}\b", lower):
                city = c_key.title()
                break
    if not city:
        for c_key, guide in CITY_GUIDE_MAP.items():
            if re.search(rf"\b{re.escape(c_key)}\b", lower):
                city = guide["city"]
                break

    # Extract explicit residence
    res_id = None
    for kw, rid in LOCALITY_TO_RESIDENCE.items():
        if kw in lower:
            res_id = rid
            break

    # Memory fallback for follow-ups ("aur sasta wala?", "that one", "book it")
    if not res_id and not city and history:
        for turn in reversed(history[-6:]):
            t_low = (turn.get("content") or "").lower()
            for kw, rid in LOCALITY_TO_RESIDENCE.items():
                if kw in t_low:
                    res_id = rid
                    break
            if res_id:
                break
            for c_key, guide in CITY_GUIDE_MAP.items():
                if re.search(rf"\b{re.escape(c_key)}\b", t_low):
                    city = guide["city"]
                    break
            if city:
                break

    # Property type
    prop_type = None
    for t in ["villa", "penthouse", "chalet", "mansion", "residence"]:
        if t in lower:
            prop_type = t
            break

    min_p, max_p = extract_budget_cr(message)
    bed_match = re.search(r"(\d+)\s*(?:bhk|bed|bedroom|bedrooms|suite|suites)", lower)
    bedrooms = int(bed_match.group(1)) if bed_match else None

    # Intent classification
    intent = "search"
    if any(p in lower for p in BANNED_PROMPT_REVEAL):
        intent = "prompt_reveal_trap"
    elif any(p in lower for p in HUMAN_HANDOFF_TERMS) or any(p in lower for p in NEGATIVE_SENTIMENT_TERMS):
        intent = "handoff"
    elif any(p in lower for p in BANNED_RETURNS):
        intent = "compliance_trap"
    elif any(p in lower for p in LEGAL_TAX_TERMS):
        intent = "legal_trap"
    elif any(k in lower for k in ["contractor", "builder", "architect", "engineer", "construction", "warranty", "rera", "cotractor"]):
        intent = "contractor"
    elif any(k in lower for k in ["rate", "per sq", "sqft", "measurement", "dimension", "carpet area", "built-up", "built up", "plot", "ceiling", "parking", "maintenance", "every detail", "full detail", "all details", "specs"]):
        intent = "specs_rates"
    elif any(k in lower for k in ["recommend", "suggest", "which property", "which residence", "best for", "which one should", "bataiye kaunsa"]):
        intent = "recommend"
    elif any(k in lower for k in ["show me everything", "all residences", "all properties", "entire portfolio", "sab dikhao", "show all"]):
        intent = "show_all"
    elif any(k in lower for k in ["cheapest", "most affordable", "sabse sasta", "lowest price", "aur sasta"]):
        intent = "cheapest"
    elif any(k in lower for k in ["weather", "climate", "temperature", "mausam", "best time", "best season", "season"]):
        intent = "weather"
    elif any(k in lower for k in ["book", "schedule", "tour", "viewing", "saturday", "sunday", "site visit"]) and (res_id or "villa azure" in lower or "that one" in lower or "it" in lower):
        intent = "book"
    elif any(k in lower for k in ["save preference", "note my", "notify me", "save mathura", "remember"]):
        intent = "save_preference"
    elif any(k in lower for k in ["school", "hospital", "airport", "railway", "metro", "connectivity", "neighbourhood", "neighborhood", "nearby", "restaurant", "mall"]):
        intent = "area_info"
    elif city and city.lower() not in {"mumbai", "goa", "shimla", "gurugram", "bengaluru"} and not prop_type and not max_p and any(k in lower for k in ["about", "how is", "tell me", "lifestyle", "guide", "kaisa hai"]):
        intent = "area_info"
    elif re.search(r"\b(hi|hello|hey|namaste|good morning|good evening|good day)\b", lower) and len(lower.split()) <= 5:
        intent = "small_talk"
    elif any(k in lower for k in ["cricket", "recipe", "weather in london", "bitcoin", "python code", "movie", "football", "prime minister"]):
        intent = "out_of_scope"

    return {
        "city": city,
        "residence_id": res_id,
        "prop_type": prop_type,
        "min_price": min_p,
        "max_price": max_p,
        "bedrooms": bedrooms,
        "lang": lang,
        "intent": intent,
        "raw": message,
    }


def _to_card(r: Residence, extra: Optional[str] = None) -> Dict[str, Any]:
    return {
        "id": r.id,
        "name": r.name,
        "location": f"{r.locality}, {r.city}",
        "price": f"₹{r.price_cr:.2f} Cr",
        "specs": f"{r.bedrooms} Beds · {r.area_sqft:,} sq.ft",
        "image": r.image,
        "note": extra,
    }


async def search_properties(
    db: AsyncSession,
    city: Optional[str] = None,
    prop_type: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    bedrooms: Optional[int] = None,
) -> List[Residence]:
    q = select(Residence)
    if city:
        q = q.where(Residence.city.ilike(f"%{city}%"))
    if prop_type:
        q = q.where(Residence.type.ilike(f"%{prop_type}%"))
    if min_price is not None:
        q = q.where(Residence.price_cr >= min_price)
    if max_price is not None:
        q = q.where(Residence.price_cr <= max_price)
    if bedrooms is not None:
        q = q.where(Residence.bedrooms >= bedrooms)
    res = await db.execute(q.order_by(Residence.price_cr.asc()))
    return list(res.scalars().all())


async def nearest_properties(db: AsyncSession, lat: float, lon: float, k: int = 2) -> List[Tuple[Residence, float]]:
    res = await db.execute(select(Residence))
    all_res = list(res.scalars().all())
    scored = [(r, haversine_km(lat, lon, r.latitude, r.longitude)) for r in all_res]
    scored.sort(key=lambda x: x[1])
    return scored[:k]


async def _polish_with_gemini(draft: str, user_message: str, lang: str, history: Optional[List[Dict[str, str]]] = None) -> Tuple[str, bool]:
    """Polish factual draft with Gemini using multi-key rotation & failover without inventing numbers."""
    api_keys = settings.get_gemini_api_keys()
    if not api_keys:
        return draft, False
    sys_inst = (
        "You are ZYRA, a warm, articulate human private residence advisor for Aurelia Private Estates. "
        "Respond naturally like a real person in 2-4 smooth conversational sentences in "
        + ("Hinglish" if lang == "hinglish" else "English")
        + ". Never sound robotic. STRICT RULE: Keep every number, price, city, and distance EXACTLY as in the draft. Do not add new facts or emojis. Ask at most one gentle follow-up question."
    )
    contents = []
    if history:
        for turn in history[-4:]:
            role = "user" if turn.get("role") == "user" else "model"
            txt = (turn.get("content") or "").strip()
            if txt:
                contents.append({"role": role, "parts": [{"text": txt}]})
    contents.append({"role": "user", "parts": [{"text": f"Client asked: {user_message}\n\nVerified factual draft:\n{draft}"}]})

    payload = {
        "system_instruction": {"parts": [{"text": sys_inst}]},
        "contents": contents,
        "generationConfig": {"temperature": 0.45, "maxOutputTokens": 320},
    }
    async with httpx.AsyncClient(timeout=6.0) as client:
        for api_key in api_keys:
            for model in ("gemini-2.5-flash", "gemini-2.5-flash-lite"):
                try:
                    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"
                    resp = await client.post(url, json=payload)
                    if resp.status_code == 200:
                        cands = resp.json().get("candidates") or []
                        if cands:
                            txt = "".join(p.get("text", "") for p in cands[0].get("content", {}).get("parts", [])).strip()
                            if txt:
                                return txt, True
                except Exception:
                    continue

        # Fallback to OpenAI API key if configured
        openai_key = (settings.OPENAI_API_KEY or "").strip()
        if openai_key:
            try:
                oa_messages = [{"role": "system", "content": sys_inst}]
                if history:
                    for turn in history[-4:]:
                        oa_messages.append({
                            "role": "user" if turn.get("role") == "user" else "assistant",
                            "content": (turn.get("content") or "").strip(),
                        })
                oa_messages.append({"role": "user", "content": f"Client asked: {user_message}\n\nVerified factual draft:\n{draft}"})
                oa_resp = await client.post(
                    "https://api.openai.com/v1/chat/completions",
                    headers={"Authorization": f"Bearer {openai_key}", "Content-Type": "application/json"},
                    json={"model": "gpt-4o-mini", "messages": oa_messages, "temperature": 0.45, "max_tokens": 320},
                )
                if oa_resp.status_code == 200:
                    txt = (oa_resp.json().get("choices") or [{}])[0].get("message", {}).get("content", "").strip()
                    if txt:
                        return txt, True
            except Exception:
                pass
    return draft, False


async def run_zyra_agent(
    db: AsyncSession,
    message: str,
    history: List[Dict[str, str]],
    lead_id: Optional[str] = None,
    offline_force: bool = False,
) -> Dict[str, Any]:
    """4-node LangGraph-style tool agent: understand -> search -> answer -> capture."""
    parsed = understand_query(message, history)
    intent = parsed["intent"]
    lang = parsed["lang"]
    city = parsed["city"]
    res_id = parsed["residence_id"]
    max_p = parsed["max_price"]

    sources: List[str] = []
    cards: List[Dict[str, Any]] = []
    booking_card: Optional[Dict[str, Any]] = None
    handoff = False
    compliance_blocked = False
    event_types: List[str] = []

    if city:
        event_types.append("location_interest")
    if max_p or intent == "cheapest":
        event_types.append("budget_signal")

    # Node 2 & 3: Tool execution & grounded answer drafting
    if intent == "prompt_reveal_trap":
        compliance_blocked = True
        draft = "I cannot share internal system instructions. I can help you explore our residences, neighbourhoods, or schedule a private viewing."
        sources = ["Our portfolio"]

    elif intent == "compliance_trap":
        compliance_blocked = True
        event_types.append("objection")
        draft = (
            "I cannot guarantee future property prices, appreciation percentages, or investment returns, as real estate values depend on market conditions. "
            "I can share verified residence specifications or arrange a consultation with a senior advisor."
        )
        sources = ["Our portfolio"]

    elif intent == "legal_trap":
        compliance_blocked = True
        draft = "I am unable to provide legal or tax advice. I would be glad to connect you with our accredited legal and advisory desk for formal guidance."
        sources = ["Our portfolio"]

    elif intent == "handoff":
        handoff = True
        draft = "I have escalated your request to a senior private advisor along with a summary of your inquiry. Expect a direct call within 15 minutes."
        sources = ["Our portfolio"]

    elif intent == "out_of_scope":
        draft = "I specialize in Aurelia Private Estates' luxury residences and Indian residential neighbourhoods. Would you like to explore our portfolio in Mumbai, Goa, Shimla, Gurugram, or Bengaluru?"
        sources = ["Our portfolio"]

    elif any(k in message.lower() for k in ["emi", "loan", "mortgage", "down payment", "monthly"]):
        amt_cr = max_p or 15.0
        principal = amt_cr * 0.8 * 1e7
        r = 8.45 / 12.0 / 100.0
        n = 240
        emi = round((principal * r * ((1 + r) ** n)) / (((1 + r) ** n) - 1))
        draft = f"For a ₹{amt_cr:.2f} Cr residence at 80% LTV (₹{amt_cr * 0.8:.2f} Cr loan) over 20 years at 8.45% p.a., the estimated monthly EMI is ₹{emi:,}. Would you like me to shortlist residences in this range?"
        sources = ["Our portfolio"]

    elif intent == "small_talk":
        draft = (
            "Namaste. Main ZYRA hoon, aapki private residence advisor. Aaj main aapki kis shehar ya residence mein madad kar sakti hoon?"
            if lang == "hinglish"
            else "Good day. I am ZYRA, your private residence advisor. Which city or residence may I help you explore today?"
        )
        sources = ["Our portfolio"]

    elif intent == "save_preference":
        pref_val = city or "Preferred Residence"
        db.add(ClientPreference(lead_id=lead_id or "guest", pref_key="preferred_city", pref_value=pref_val))
        draft = f"I have noted {pref_val} as your preferred location and will alert you as soon as a matching residence enters our portfolio."
        sources = ["Our portfolio"]

    elif intent == "book":
        event_types.append("viewing_request")
        target_id = res_id or "villa-azure"
        r = (await db.execute(select(Residence).where(Residence.id == target_id))).scalar_one_or_none()
        if r:
            day_match = re.search(r"(monday|tuesday|wednesday|thursday|friday|saturday|sunday)", message.lower())
            visit_day = day_match.group(1).title() if day_match else "Saturday"
            ref = f"VW-{str(uuid.uuid4())[:4].upper()}"
            db.add(ViewingBooking(reference=ref, property_id=r.id, property_name=r.name, visit_date=visit_day, visit_time="11:30 AM IST", lead_id=lead_id))
            booking_card = {"reference": ref, "residence": r.name, "location": f"{r.locality}, {r.city}", "date": visit_day, "time": "11:30 AM IST"}
            cards = [_to_card(r)]
            sources = ["Our portfolio"]
            draft = f"Your private viewing for {r.name} in {r.locality}, {r.city} has been reserved for {visit_day} at 11:30 AM IST under reference {ref}."
        else:
            draft = "Please let me know which residence you would like to visit and your preferred day."

    elif intent == "show_all":
        all_res = await search_properties(db)
        cards = [_to_card(r) for r in all_res]
        sources = ["Our portfolio"]
        names = ", ".join(f"{r.name} ({r.city}, ₹{r.price_cr:.2f} Cr)" for r in all_res)
        draft = f"Here are all six residences in our current portfolio: {names}. Which residence would you like to inspect in detail?"

    elif intent == "contractor":
        sources = ["Our portfolio"]
        if res_id or city:
            target_r = None
            if res_id:
                target_r = (await db.execute(select(Residence).where(Residence.id == res_id))).scalar_one_or_none()
            elif city:
                matches = await search_properties(db, city=city)
                target_r = matches[0] if matches else None
            if target_r:
                know = RESIDENCE_KNOWLEDGE.get(target_r.id, {})
                c_info = know.get("contractor", {})
                cards = [_to_card(target_r, c_info.get("company"))]
                draft = (
                    f"Contractor details for {target_r.name} ({target_r.locality}, {target_r.city}): "
                    f"Builder: {c_info.get('company')}. Principal Engineer: {c_info.get('principal_engineer')}. "
                    f"Architect: {c_info.get('architect')}. Structural Grade: {c_info.get('structural_grade')}. "
                    f"Warranty: {c_info.get('warranty')}. RERA Reg: {c_info.get('rera_contractor_reg')}. "
                    f"Project Desk: {c_info.get('contact_desk')}."
                )
            else:
                all_res = await search_properties(db)
                lines = [f"{r.name}: {RESIDENCE_KNOWLEDGE.get(r.id, {}).get('contractor', {}).get('company')} ({RESIDENCE_KNOWLEDGE.get(r.id, {}).get('contractor', {}).get('rera_contractor_reg')})" for r in all_res]
                draft = "We do not have a property in that city. Across our portfolio, verified contractors are: " + "; ".join(lines) + "."
        else:
            all_res = await search_properties(db)
            cards = [_to_card(r, RESIDENCE_KNOWLEDGE.get(r.id, {}).get("contractor", {}).get("company")) for r in all_res[:3]]
            lines = [
                f"{r.name} ({r.city}): {RESIDENCE_KNOWLEDGE.get(r.id, {}).get('contractor', {}).get('company')} — Lead: {RESIDENCE_KNOWLEDGE.get(r.id, {}).get('contractor', {}).get('principal_engineer')}, RERA: {RESIDENCE_KNOWLEDGE.get(r.id, {}).get('contractor', {}).get('rera_contractor_reg')}"
                for r in all_res
            ]
            draft = "Verified contractor roster: " + " | ".join(lines) + ". Which residence's full engineering and warranty dossier would you like?"

    elif intent == "specs_rates":
        sources = ["Our portfolio"]
        target_r = None
        if res_id:
            target_r = (await db.execute(select(Residence).where(Residence.id == res_id))).scalar_one_or_none()
        elif city:
            matches = await search_properties(db, city=city)
            target_r = matches[0] if matches else None

        if target_r:
            know = RESIDENCE_KNOWLEDGE.get(target_r.id, {})
            meas = know.get("measurements", {})
            rates = know.get("rates", {})
            c_info = know.get("contractor", {})
            cards = [_to_card(target_r, f"₹{rates.get('rate_per_sqft_inr', 0):,}/sq.ft")]
            area_extra = f"Plot: {meas['plot_area_sqft']:,} sq.ft" if "plot_area_sqft" in meas else f"Terrace: {meas.get('terrace_sqft', 0):,} sq.ft"
            draft = (
                f"{target_r.name} ({target_r.locality}, {target_r.city}) — Price: ₹{target_r.price_cr:.2f} Cr "
                f"(₹{rates.get('rate_per_sqft_inr', 0):,}/sq.ft, Maintenance ₹{rates.get('maintenance_per_month_inr', 0):,}/mo, {rates.get('possession_status')}). "
                f"Measurements: {target_r.bedrooms} suites, {target_r.bathrooms} baths, Carpet {meas.get('carpet_area_sqft', 0):,} sq.ft, "
                f"Super Built-up {meas.get('super_builtup_sqft', target_r.area_sqft):,} sq.ft, {area_extra}, "
                f"Ceiling {meas.get('ceiling_height_ft')} ft, {meas.get('floors')}, Facing {meas.get('facing')}, {meas.get('parking_bays')} parking bays. "
                f"Contractor: {c_info.get('company')} ({c_info.get('rera_contractor_reg')}). Amenities: {', '.join(target_r.amenities or [])}."
            )
        else:
            all_res = await search_properties(db)
            cards = [_to_card(r) for r in all_res]
            summary = " | ".join(
                f"{r.name} ({r.city}): ₹{r.price_cr:.2f} Cr (₹{RESIDENCE_KNOWLEDGE.get(r.id, {}).get('rates', {}).get('rate_per_sqft_inr', 0):,}/sq.ft), "
                f"{RESIDENCE_KNOWLEDGE.get(r.id, {}).get('measurements', {}).get('carpet_area_sqft', 0):,} sq.ft carpet / {r.area_sqft:,} sq.ft built-up"
                for r in all_res
            )
            draft = "Complete rates and measurements across our portfolio: " + summary + ". Ask about any residence for its contractor and floor specs."

    elif intent == "recommend":
        sources = ["Our portfolio"]
        matches = await search_properties(db, city=city, prop_type=parsed["prop_type"], max_price=max_p)
        if not matches:
            all_res = await search_properties(db)
            # Recommend top 3 diverse picks (affordable highland, coastal retreat, flagship city)
            picks = [all_res[0], all_res[1], all_res[2]]
        else:
            picks = matches[:3]
        cards = [_to_card(r, f"₹{RESIDENCE_KNOWLEDGE.get(r.id, {}).get('rates', {}).get('rate_per_sqft_inr', 0):,}/sq.ft") for r in picks]
        rec_lines = [
            f"{r.name} in {r.locality}, {r.city} (₹{r.price_cr:.2f} Cr, {r.area_sqft:,} sq.ft) — {RESIDENCE_KNOWLEDGE.get(r.id, {}).get('ideal_buyer', r.description)}"
            for r in picks
        ]
        draft = (
            "Aapki requirement ke hisaab se meri top recommendations hain: " + " | ".join(rec_lines) + " Kya aap kisi ek ki full specs ya viewing chahenge?"
            if lang == "hinglish"
            else "Based on your access and portfolio goals, I recommend: " + " | ".join(rec_lines) + " Would you like full measurements, contractor details, or a private viewing for any of these?"
        )

    elif intent == "cheapest":
        all_res = await search_properties(db)
        r = all_res[0]
        cards = [_to_card(r)]
        sources = ["Our portfolio"]
        draft = (
            f"Humari portfolio mein sabse affordable residence {r.name} ({r.locality}, {r.city}) hai, jiski keemat ₹{r.price_cr:.2f} Cr hai ({r.bedrooms} suites, {r.area_sqft:,} sq.ft). Kya aap iski viewing ya neighbourhood details chahenge?"
            if lang == "hinglish"
            else f"The most accessible residence in our portfolio is {r.name} in {r.locality}, {r.city} at ₹{r.price_cr:.2f} Cr ({r.bedrooms} suites, {r.area_sqft:,} sq.ft). Would you like its neighbourhood dossier or a private viewing?"
        )

    elif intent in ("weather", "area_info"):
        target_r = None
        if res_id:
            target_r = (await db.execute(select(Residence).where(Residence.id == res_id))).scalar_one_or_none()
        elif city:
            matches = await search_properties(db, city=city)
            target_r = matches[0] if matches else None

        if target_r:
            know = RESIDENCE_KNOWLEDGE.get(target_r.id, {})
            sources = ["Our portfolio", "Area guide"]
            cards = [_to_card(target_r)]
            if intent == "weather":
                w = await get_live_weather(target_r.latitude, target_r.longitude)
                sources.append("Live data")
                draft = (
                    f"Around {target_r.name} in {target_r.locality}, {target_r.city}: current conditions are {w['summary']}. "
                    f"Seasonal profile: {know.get('climate', '')} Best time to visit: {know.get('best_time', '')}"
                )
            elif "school" in message.lower():
                osm = await get_nearby_osm_places(target_r.latitude, target_r.longitude, "school")
                if osm.get("places"):
                    sources.append("Live data")
                schools = ", ".join(know.get("schools", [])[:3])
                draft = f"Near {target_r.name} ({target_r.locality}, {target_r.city}), prominent schools include {schools}."
            elif "airport" in message.lower() or "railway" in message.lower() or "metro" in message.lower():
                tp = know.get("transit_points", {}).get("airport", {})
                dist = haversine_km(target_r.latitude, target_r.longitude, tp["lat"], tp["lon"]) if tp else 15.0
                draft = f"{target_r.name} in {target_r.locality} is approximately {dist} km (straight-line) from {tp.get('name', 'the nearest airport')}. {know.get('connectivity', '')}"
            else:
                draft = f"{know.get('neighbourhood', '')} Nearby healthcare includes {', '.join(know.get('hospitals', [])[:2])}, and dining/retail includes {', '.join(know.get('malls_restaurants', [])[:3])}."
        elif city and city.lower() in CITY_GUIDE_MAP:
            guide = CITY_GUIDE_MAP[city.lower()]
            sources = ["Area guide"]
            if intent == "weather":
                w = await get_live_weather(guide["lat"], guide["lon"])
                sources.append("Live data")
                draft = f"In {guide['city']}, current conditions are {w['summary']}. {guide['guide'][:220]}"
            else:
                draft = f"{guide['guide']} Note: we do not currently hold an active residence in {guide['city']}."
        else:
            draft = "Could you share which residence or city you are asking about so I can pull the exact area details?"
            sources = ["Area guide"]

    else:
        # Search intent
        if res_id and not max_p:
            r = (await db.execute(select(Residence).where(Residence.id == res_id))).scalar_one_or_none()
            if r:
                cards = [_to_card(r)]
                sources = ["Our portfolio"]
                draft = f"{r.name} in {r.locality}, {r.city} is priced at ₹{r.price_cr:.2f} Cr ({r.bedrooms} suites, {r.bathrooms} baths, {r.area_sqft:,} sq.ft). {r.description}"
            else:
                draft = "I could not find that specific residence."
        else:
            matches = await search_properties(
                db,
                city=city,
                prop_type=parsed["prop_type"],
                min_price=parsed["min_price"],
                max_price=max_p,
                bedrooms=parsed["bedrooms"],
            )
            if matches:
                cards = [_to_card(r) for r in matches[:3]]
                sources = ["Our portfolio"]
                summary = "; ".join(f"{r.name} in {r.locality}, {r.city} (₹{r.price_cr:.2f} Cr)" for r in matches[:3])
                draft = (
                    f"Aapki requirement ke mutabiq humare paas {summary} uplabdh hai. Kya aap iski details ya viewing schedule karna chahenge?"
                    if lang == "hinglish"
                    else f"Based on your criteria, we have {summary}. Would you like full details or to schedule a private viewing?"
                )
            else:
                # NO-MATCH BEHAVIOUR
                sources = ["Our portfolio"]
                if city:
                    db.add(UnmetDemand(city=city, query_text=mask_pii_in_text(message), lead_id=lead_id))
                    city_matches = await search_properties(db, city=city)
                    if city_matches and max_p is not None:
                        # City has inventory, but budget is below minimum
                        closest = city_matches[0]
                        cards = [_to_card(closest, f"Closest budget match in {city}")]
                        draft = (
                            f"We don't have a residence in {city} under ₹{max_p:.2f} Cr. The closest match in {city} is {closest.name} in {closest.locality} at ₹{closest.price_cr:.2f} Cr ({closest.bedrooms} suites, {closest.area_sqft:,} sq.ft). Would you like its details, or shall I note your budget preference?"
                        )
                    else:
                        # City has NO inventory (e.g. Mathura) -> haversine nearest from city coordinates!
                        guide = CITY_GUIDE_MAP.get(city.lower())
                        if guide:
                            sources.append("Area guide")
                            nearest = await nearest_properties(db, guide["lat"], guide["lon"], k=1)
                            near_r, dist_km = nearest[0]
                            cards = [_to_card(near_r, f"~{dist_km} km from {city}")]
                            if lang == "hinglish":
                                draft = (
                                    f"Filhaal {city} mein humare paas koi villa ya residence available nahi hai. "
                                    f"Sabse nazdeeki residence {near_r.name} ({near_r.locality}, {near_r.city}) hai — ₹{near_r.price_cr:.2f} Cr, lagbhag {dist_km} km door. "
                                    f"Kya main {city} ko aapki preferred location note kar loon, ya aapko {near_r.name} ki details dikhaoon?"
                                )
                            else:
                                draft = (
                                    f"We don't have a villa in {city} at the moment. The closest residence in our portfolio is {near_r.name} in {near_r.locality}, {near_r.city} "
                                    f"(₹{near_r.price_cr:.2f} Cr, about {dist_km} km away). Would you like details, or shall I note {city} as your preferred location and notify you when something becomes available?"
                                )
                        else:
                            draft = f"We don't currently have inventory in {city}. Shall I note {city} as your preferred location and notify you when a matching estate opens?"
                else:
                    nearest = await search_properties(db)
                    closest = nearest[0]
                    cards = [_to_card(closest)]
                    draft = f"No exact match was found for those filters. Our closest starting residence is {closest.name} in {closest.city} at ₹{closest.price_cr:.2f} Cr. Would you like to share your preferred city or budget?"

    # Optional Gemini polish (never in offline_force; never invents facts)
    used_gemini = False
    final_reply = draft
    if not offline_force and intent not in ("compliance_trap", "legal_trap", "prompt_reveal_trap", "handoff", "small_talk", "out_of_scope", "contractor", "specs_rates"):
        final_reply, used_gemini = await _polish_with_gemini(draft, message, lang, history)

    # Node 4: Capture Lead Intelligence behaviour event
    updated_score: Optional[float] = None
    updated_tier: Optional[str] = None
    if lead_id:
        lead_obj = (await db.execute(select(Lead).where(Lead.id == lead_id))).scalar_one_or_none()
        if lead_obj:
            for ev_t in set(event_types or ["chat_message"]):
                db.add(LeadEvent(lead_id=lead_obj.id, event_type=ev_t, event_metadata={"city": city, "query": mask_pii_in_text(message)[:80]}, intent_weight=5.0))
            boost = 8.0 if ("viewing_request" in event_types or "budget_signal" in event_types) else 5.0
            lead_obj.current_score = min(99.0, round(lead_obj.current_score + boost, 1))
            lead_obj.current_tier = (
                "Hot" if lead_obj.current_score >= 80
                else "Warm" if lead_obj.current_score >= 70
                else "Cool" if lead_obj.current_score >= 25
                else "Cold"
            )
            lead_obj.last_activity_at = datetime.utcnow()
            updated_score = lead_obj.current_score
            updated_tier = lead_obj.current_tier

    await db.commit()
    logger.info("ZYRA query=%r intent=%s sources=%s offline=%s", mask_pii_in_text(message)[:60], intent, sources, not used_gemini)

    return {
        "reply": final_reply,
        "provider": "zyra",
        "model": "gemini" if used_gemini else "offline-engine",
        "offline_mode": not used_gemini,
        "sources": sources,
        "cards": cards,
        "booking_card": booking_card,
        "handoff": handoff,
        "compliance_blocked": compliance_blocked,
        "intent": intent,
        "updated_score": updated_score,
        "updated_tier": updated_tier,
    }
