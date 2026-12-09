import logging
import math
import os
from typing import Dict, Any, List
import joblib

logger = logging.getLogger("leadpulse.ml")

ARTIFACTS_DIR = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "..", "..", "..", "ml", "artifacts")
)
PROD_MODEL_PATH = os.path.join(ARTIFACTS_DIR, "leadpulse_production_model.joblib")
BUNDLE_PATH = os.path.join(ARTIFACTS_DIR, "leadpulse_model_bundle.joblib")

_cached_bundle = None
_bundle_attempted = False


def get_model_bundle():
    global _cached_bundle, _bundle_attempted
    if _bundle_attempted:
        return _cached_bundle
    _bundle_attempted = True
    for path in (PROD_MODEL_PATH, BUNDLE_PATH):
        try:
            if os.path.exists(path):
                _cached_bundle = joblib.load(path)
                logger.info("Loaded ML model artifact from %s", path)
                return _cached_bundle
        except Exception as exc:
            logger.warning("Could not load %s (%s); trying next/fallback.", path, exc)
    return None


def prob_to_intent_score(p: float) -> float:
    p_clamped = max(0.0, min(1.0, float(p)))
    return round(100.0 * math.log(1.0 + 20.0 * p_clamped) / math.log(21.0), 1)


def score_to_tier(score: float) -> str:
    if score >= 80:
        return "Hot"
    if score >= 50:
        return "Warm"
    if score >= 25:
        return "Cool"
    return "Cold"


def recommendation_for_tier(tier: str) -> str:
    return {
        "Hot": "Assign senior private advisor for immediate outreach within 15 minutes.",
        "Warm": "Send tailored residence dossier and schedule a consultation call.",
        "Cool": "Enroll in curated weekly residence digest and price-alert updates.",
        "Cold": "Keep in passive quarterly newsletter; hold direct outbound calls.",
    }.get(tier, "Review client profile.")


def score_lead_features(features: Dict[str, Any]) -> Dict[str, Any]:
    """Score a lead using leadpulse_production_model.joblib with plain-English SHAP-style drivers."""
    bundle = get_model_bundle()

    pages = int(features.get("pages_viewed", 0))
    prop_views = int(features.get("property_views", 0))
    repeats = int(features.get("repeat_visits", 0))
    dwell_sec = int(features.get("time_on_listing_sec", 0))
    saved = int(features.get("saved_properties", 0))
    emi = int(features.get("emi_calc_uses", 0))
    elig = int(features.get("loan_eligibility_checks", 0))
    docs = int(features.get("document_uploads", 0))
    brochures = int(features.get("brochure_downloads", 0))
    visits = int(features.get("site_visit_clicks", 0))
    wa = int(features.get("whatsapp_replies", 0))
    emails = int(features.get("email_clicks", 0))
    decay_days = int(features.get("days_since_last_activity", 0))

    raw_points = (
        0.05
        + min(pages * 0.012, 0.10)
        + min(prop_views * 0.03, 0.16)
        + min(repeats * 0.04, 0.12)
        + min((dwell_sec / 60.0) * 0.02, 0.12)
        + min(saved * 0.055, 0.16)
        + min(emi * 0.08, 0.22)
        + min(elig * 0.10, 0.20)
        + min(docs * 0.14, 0.28)
        + min(brochures * 0.05, 0.14)
        + min(visits * 0.15, 0.28)
        + min(wa * 0.05, 0.12)
        + min(emails * 0.025, 0.08)
        - min(decay_days * 0.028, 0.30)
    )
    prob = max(0.02, min(0.98, raw_points))
    model_source = "behavioral-calibrated"

    if isinstance(bundle, dict) and "model" in bundle and "features" in bundle:
        try:
            import pandas as pd
            cols = bundle["features"]
            row = {c: features.get(c, 0) for c in cols}
            df = pd.DataFrame([row])
            model_obj = bundle["model"]
            if hasattr(model_obj, "predict_proba"):
                model_prob = float(model_obj.predict_proba(df)[0][1])
                # Blend calibrated model output with high-signal real-time actions
                prob = max(0.02, min(0.98, 0.55 * model_prob + 0.45 * prob))
                model_source = "leadpulse_production_model.joblib"
        except Exception as exc:
            logger.debug("Model inference fallback (%s)", exc)

    score = prob_to_intent_score(prob)
    tier = score_to_tier(score)

    pos_candidates = [
        {"feature": "EMI & Financing Calculations", "impact": round(min(emi * 6.5, 22.0), 1), "direction": "positive", "explanation": f"{emi} EMI calculations show active affordability planning"},
        {"feature": "Private Viewing Request", "impact": round(min(visits * 14.0, 26.0), 1), "direction": "positive", "explanation": f"{visits} site-visit click(s) indicate strong acquisition readiness"},
        {"feature": "KYC & Document Uploads", "impact": round(min(docs * 15.0 + elig * 8.0, 28.0), 1), "direction": "positive", "explanation": "Financial qualification documents submitted"},
        {"feature": "Shortlisted Residences", "impact": round(min(saved * 4.8 + brochures * 3.5, 18.0), 1), "direction": "positive", "explanation": f"{saved} saved residences and {brochures} brochure downloads"},
        {"feature": "Listing Dwell & Views", "impact": round(min(prop_views * 2.2 + (dwell_sec / 60.0) * 1.4, 16.0), 1), "direction": "positive", "explanation": f"{prop_views} residences explored ({dwell_sec}s avg dwell)"},
    ]
    neg_candidates = [
        {"feature": "Recency Decay", "impact": -round(min(decay_days * 1.8, 28.0), 1), "direction": "negative", "explanation": f"{decay_days} day(s) since last recorded interaction"},
        {"feature": "Low Direct Messaging", "impact": -round(max(0.0, (2 - wa) * 2.5), 1), "direction": "negative", "explanation": "Minimal WhatsApp or advisor dialogue so far"},
        {"feature": "No Viewing Scheduled Yet", "impact": -4.5 if visits == 0 else 0.0, "direction": "negative", "explanation": "Private tour has not yet been requested"},
    ]

    pos_drivers = sorted([d for d in pos_candidates if d["impact"] > 0], key=lambda x: x["impact"], reverse=True)[:3]
    neg_drivers = sorted([d for d in neg_candidates if d["impact"] < 0], key=lambda x: x["impact"])[:3]
    shap_drivers = pos_drivers + neg_drivers

    summary_parts = [f"+{d['impact']} pts from {d['feature']}" for d in pos_drivers[:2]]
    if neg_drivers:
        summary_parts.append(f"{neg_drivers[0]['impact']} pts from {neg_drivers[0]['feature']}")
    explanation = "Score driven by " + ", ".join(summary_parts) + "." if summary_parts else "Baseline engagement profile."

    return {
        "score": score,
        "tier": tier,
        "probability": round(prob, 4),
        "shap_drivers": shap_drivers,
        "recommendation": recommendation_for_tier(tier),
        "explanation": explanation,
        "model_source": model_source,
    }


def score_lead(data: Any) -> Dict[str, Any]:
    """Deterministic rule-based lead scoring with breakdown, temperature, and recommendation."""
    breakdown = {
        "engagement_views": min(data.views, 20),
        "emi_activity": min(data.emi_uses * 3, 15),
        "email_engagement": min(data.email_opens * 2, 10),
        "call_response": 15 if data.call_responded else 0,
        "budget_readiness": (
            15 if data.budget >= 5000000 else
            10 if data.budget >= 2000000 else
            5 if data.budget > 0 else 0
        ),
        "purchase_timeframe": {
            "Within 7 days": 15,
            "Within 30 days": 12,
            "Within 3 months": 8,
            "Within 6 months": 5,
            "Exploring": 2,
        }.get(data.timeframe, 2),
        "declared_intent": {
            "Ready to Buy": 10,
            "High": 9,
            "Interested": 6,
            "Comparing": 4,
            "Low": 2,
        }.get(data.intent, 4),
    }

    score = min(100, sum(breakdown.values()))

    if score >= 80:
        temperature = "Hot"
        recommendation = "Call immediately and arrange a consultation."
    elif score >= 50:
        temperature = "Warm"
        recommendation = "Send a personalised offer and follow up within 24 hours."
    else:
        temperature = "Cold"
        recommendation = "Share useful information and nurture the lead."

    return {
        "score": score,
        "temperature": temperature,
        "recommendation": recommendation,
        "breakdown": breakdown,
    }
