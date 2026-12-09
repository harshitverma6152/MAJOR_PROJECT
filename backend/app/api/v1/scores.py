from typing import List, Dict, Any
from fastapi import APIRouter
from app.schemas.schemas import WhatIfRequest, WhatIfResponse, LeadScoringBase
from app.services.ml_service import score_lead_features, score_lead

router = APIRouter(prefix="/scores", tags=["Scores & Simulator"])


@router.post("/score-lead")
async def score_lead_endpoint(data: LeadScoringBase):
    """Deterministic lead scoring endpoint returning score, temperature, recommendation, and breakdown."""
    return score_lead(data)


@router.post("/score")
async def score_lead(req: WhatIfRequest):
    """Production scoring endpoint backed by leadpulse_model_bundle.joblib + behavioral fallback."""
    return score_lead_features(req.model_dump())

@router.post("/what-if", response_model=WhatIfResponse)
async def what_if_simulation(req: WhatIfRequest):
    # Dynamic behavioral intent scoring simulation
    base_score = 15.0

    # Behavioral weights
    w_pages = min(req.pages_viewed * 0.8, 12.0)
    w_property_views = min(req.property_views * 2.5, 20.0)
    w_repeats = min(req.repeat_visits * 4.0, 16.0)
    w_time = min((req.time_on_listing_sec / 60.0) * 1.5, 15.0)
    w_saved = min(req.saved_properties * 6.0, 18.0)
    w_emi = min(req.emi_calc_uses * 8.5, 25.0)
    w_eligibility = min(req.loan_eligibility_checks * 12.0, 24.0)
    w_docs = min(req.document_uploads * 18.0, 36.0)
    w_brochure = min(req.brochure_downloads * 5.0, 15.0)
    w_visit_click = min(req.site_visit_clicks * 15.0, 30.0)
    w_whatsapp = min(req.whatsapp_replies * 7.5, 15.0)
    w_email = min(req.email_clicks * 3.0, 9.0)

    # Inactivity decay
    decay = min(req.days_since_last_activity * 2.2, 35.0)

    total_points = (
        base_score
        + w_pages
        + w_property_views
        + w_repeats
        + w_time
        + w_saved
        + w_emi
        + w_eligibility
        + w_docs
        + w_brochure
        + w_visit_click
        + w_whatsapp
        + w_email
        - decay
    )

    final_score = round(max(3.0, min(99.0, total_points)), 1)
    probability = round(final_score / 100.0, 4)

    if final_score >= 80:
        tier = "Hot"
        recommendation = "Immediate AI Agent engagement or instant senior sales rep callback within 5 minutes."
    elif final_score >= 50:
        tier = "Warm"
        recommendation = "Send tailored WhatsApp EMI options and automated property brochure follow-up."
    elif final_score >= 25:
        tier = "Cool"
        recommendation = "Enroll into 7-day email nurture campaign with personalized price alerts."
    else:
        tier = "Cold"
        recommendation = "Low frequency newsletter retargeting; avoid sales phone outreach."

    # Top drivers breakdown
    drivers = [
        {"feature": "EMI Calculator Engagement", "impact": round(w_emi, 1), "direction": "positive", "desc": f"{req.emi_calc_uses} calculations"},
        {"feature": "Document & Eligibility Checks", "impact": round(w_docs + w_eligibility, 1), "direction": "positive", "desc": "High qualification signal"},
        {"feature": "Listing Dwell & Property Views", "impact": round(w_property_views + w_time, 1), "direction": "positive", "desc": f"{req.property_views} views / {req.time_on_listing_sec}s dwell"},
        {"feature": "Site Visit / Action Click", "impact": round(w_visit_click, 1), "direction": "positive", "desc": f"{req.site_visit_clicks} scheduled clicks"},
        {"feature": "Inactivity Recency Decay", "impact": -round(decay, 1), "direction": "negative", "desc": f"{req.days_since_last_activity} days since last action"}
    ]
    # Filter drivers with non-zero impact and sort
    drivers = sorted([d for d in drivers if abs(d["impact"]) > 0], key=lambda x: abs(x["impact"]), reverse=True)

    return {
        "score": final_score,
        "tier": tier,
        "probability": probability,
        "shap_drivers": drivers,
        "recommendation": recommendation
    }
