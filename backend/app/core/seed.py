from types import SimpleNamespace
from app.models.entities import Lead
from app.services.ml_service import score_lead

SAMPLE_LEADS = [
    {
        "name": "Aarav Sharma",
        "email": "aarav@example.com",
        "phone": "9876501001",
        "segment": "Real Estate",
        "source": "Website",
        "budget": 8500000,
        "views": 18,
        "emi_uses": 4,
        "email_opens": 5,
        "call_responded": True,
        "timeframe": "Within 7 days",
        "intent": "Ready to Buy",
        "status": "Contacted",
    },
    {
        "name": "Priya Verma",
        "email": "priya@example.com",
        "phone": "9876501002",
        "segment": "Finance",
        "source": "Referral",
        "budget": 3200000,
        "views": 9,
        "emi_uses": 3,
        "email_opens": 3,
        "call_responded": True,
        "timeframe": "Within 30 days",
        "intent": "High",
        "status": "New",
    },
    {
        "name": "Kabir Singh",
        "email": "kabir@example.com",
        "phone": "9876501003",
        "segment": "Real Estate",
        "source": "Social Media",
        "budget": 1800000,
        "views": 5,
        "emi_uses": 1,
        "email_opens": 2,
        "call_responded": False,
        "timeframe": "Within 3 months",
        "intent": "Comparing",
        "status": "New",
    },
    {
        "name": "Meera Gupta",
        "email": "meera@example.com",
        "phone": "9876501004",
        "segment": "Finance",
        "source": "Campaign",
        "budget": 1200000,
        "views": 2,
        "emi_uses": 0,
        "email_opens": 1,
        "call_responded": False,
        "timeframe": "Exploring",
        "intent": "Low",
        "status": "Nurturing",
    },
    {
        "name": "Rohan Patel",
        "email": "rohan@example.com",
        "phone": "9876501005",
        "segment": "Real Estate",
        "source": "Property Portal",
        "budget": 6200000,
        "views": 14,
        "emi_uses": 5,
        "email_opens": 4,
        "call_responded": True,
        "timeframe": "Within 30 days",
        "intent": "Interested",
        "status": "Contacted",
    },
]


def seed_if_empty(db):
    if db.query(Lead).count() > 0:
        return

    for idx, item in enumerate(SAMPLE_LEADS):
        result = score_lead(SimpleNamespace(**item))
        lead = Lead(
            lead_code=f"AE-S{100 + idx}",
            vertical="finance" if item["segment"].lower() == "finance" else "real_estate",
            segment=item["segment"],
            full_name=item["name"],
            email=item["email"],
            phone=item["phone"],
            city="Mumbai",
            budget_min=item["budget"] * 0.85,
            budget_max=item["budget"],
            source_channel=item["source"],
            views_count=item["views"],
            purchase_timeframe=item["timeframe"],
            pipeline_stage=item["status"],
            current_score=float(result["score"]),
            current_tier=result["temperature"],
        )
        db.add(lead)

    db.commit()
