import asyncio
import os
import sys
import random
from datetime import datetime, timedelta

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "backend")))

from app.core.database import AsyncSessionLocal, engine, Base
from app.models.entities import Lead, LeadEvent, LeadScore, User
from app.services.ml_service import score_lead_features
from sqlalchemy.future import select
from sqlalchemy import func

FIRST_NAMES = [
    "Aarav", "Vivaan", "Aditya", "Vihaan", "Arjun", "Reyansh", "Rohan", "Karan",
    "Siddharth", "Vikram", "Kabir", "Dev", "Ananya", "Diya", "Isha", "Meera",
    "Kavya", "Riya", "Nisha", "Priya", "Ritika", "Neha", "Aisha", "Tara",
    "Nikhil", "Pranav", "Varun", "Harsh", "Shreya", "Aditi"
]
LAST_NAMES = [
    "Mehta", "Kapoor", "Malhotra", "Singhania", "Patel", "Nair", "Iyer", "Rao",
    "Deshmukh", "Joshi", "Kulkarni", "Bhatia", "Chopra", "Khanna", "Bansal",
    "Agarwal", "Verma", "Menon", "Oberoi", "Goenka"
]

CITY_LOCALITIES = {
    "Mumbai": ["Malabar Hill", "Worli Sea Face", "Bandra West", "Juhu", "Pali Hill", "Cuffe Parade"],
    "Bengaluru": ["Sadashivanagar", "Indiranagar", "Koramangala", "Lavelle Road"],
    "Delhi NCR": ["DLF Camellias", "Vasant Vihar", "Golf Links", "Jor Bagh"],
    "Hyderabad": ["Jubilee Hills", "Banjara Hills", "Kokapet"],
    "Pune": ["Koregaon Park", "Kalyani Nagar", "Boat Club Road"],
    "Goa": ["Assagao Ridge", "Vagator", "Reis Magos"],
}

VERTICALS = ["real_estate", "real_estate", "home_loan", "investment", "personal_loan"]
SOURCES = ["Referral Network", "Organic Search", "Google Ads", "WhatsApp Outreach", "Meta (IG/FB)"]
PROPERTY_TYPES = ["Sea-Facing Penthouse", "Limestone Villa", "Heritage Bungalow", "Garden Duplex", "Private Estate"]
OCCUPATIONS = ["Managing Director", "Venture Partner", "Surgeon", "Tech Founder", "Industrialist", "Family Office Principal"]
INCOME_BANDS = ["₹50L - ₹1Cr PA", "₹1Cr - ₹3Cr PA", "₹3Cr+ PA", "₹25L - ₹50L PA"]


def mask_phone(idx: int) -> str:
    return f"+91 98XXX XX{100 + (idx % 899):03d}"


def mask_email(first: str, last: str, idx: int) -> str:
    return f"{first[0].lower()}***{last[:2].lower()}{idx}@privateclient.in"


async def seed_database_leads(n_leads_to_db: int = 400):
    """Seed 400 realistic Indian HNI leads with scored intent & history if DB has fewer."""
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with AsyncSessionLocal() as session:
        count_res = await session.execute(select(func.count(Lead.id)))
        existing_count = count_res.scalar() or 0
        if existing_count >= n_leads_to_db:
            print(f"Database already contains {existing_count} leads. Skipping seed.")
            return

        users_res = await session.execute(select(User))
        users = users_res.scalars().all()
        agent_ids = [u.id for u in users] if users else [None]

        random.seed(42)
        needed = n_leads_to_db - existing_count
        print(f"Seeding {needed} realistic Indian leads into database (target {n_leads_to_db})...")

        for i in range(existing_count, n_leads_to_db):
            first = random.choice(FIRST_NAMES)
            last = random.choice(LAST_NAMES)
            city = random.choice(list(CITY_LOCALITIES.keys()))
            locality = random.choice(CITY_LOCALITIES[city])
            vertical = random.choice(VERTICALS)
            source = random.choices(SOURCES, weights=[0.18, 0.24, 0.25, 0.15, 0.18])[0]
            prop_type = random.choice(PROPERTY_TYPES)

            # Behavioral profile
            archetype = random.choices(["hot", "warm", "cool", "cold"], weights=[0.16, 0.20, 0.30, 0.34])[0]
            if archetype == "hot":
                feats = {
                    "pages_viewed": random.randint(8, 18),
                    "property_views": random.randint(5, 10),
                    "repeat_visits": random.randint(3, 6),
                    "time_on_listing_sec": random.randint(240, 600),
                    "saved_properties": random.randint(2, 5),
                    "emi_calc_uses": random.randint(2, 5),
                    "loan_eligibility_checks": random.randint(1, 2),
                    "document_uploads": random.randint(0, 1),
                    "brochure_downloads": random.randint(1, 3),
                    "site_visit_clicks": 1,
                    "whatsapp_replies": random.randint(1, 3),
                    "email_clicks": random.randint(1, 3),
                    "days_since_last_activity": random.randint(0, 1),
                    "vertical": vertical,
                }
                stage = random.choice(["Qualified", "Visit_Scheduled", "Negotiation", "Won"])
            elif archetype == "warm":
                feats = {
                    "pages_viewed": random.randint(5, 10),
                    "property_views": random.randint(3, 6),
                    "repeat_visits": random.randint(1, 3),
                    "time_on_listing_sec": random.randint(120, 260),
                    "saved_properties": random.randint(1, 3),
                    "emi_calc_uses": random.randint(1, 2),
                    "loan_eligibility_checks": 0,
                    "document_uploads": 0,
                    "brochure_downloads": random.randint(1, 2),
                    "site_visit_clicks": 0,
                    "whatsapp_replies": random.randint(0, 2),
                    "email_clicks": random.randint(1, 2),
                    "days_since_last_activity": random.randint(1, 4),
                    "vertical": vertical,
                }
                stage = random.choice(["Contacted", "Qualified"])
            elif archetype == "cool":
                feats = {
                    "pages_viewed": random.randint(2, 6),
                    "property_views": random.randint(1, 3),
                    "repeat_visits": random.randint(0, 1),
                    "time_on_listing_sec": random.randint(45, 130),
                    "saved_properties": random.randint(0, 1),
                    "emi_calc_uses": 0,
                    "loan_eligibility_checks": 0,
                    "document_uploads": 0,
                    "brochure_downloads": random.randint(0, 1),
                    "site_visit_clicks": 0,
                    "whatsapp_replies": 0,
                    "email_clicks": random.randint(0, 1),
                    "days_since_last_activity": random.randint(4, 10),
                    "vertical": vertical,
                }
                stage = random.choice(["New", "Contacted"])
            else:
                feats = {
                    "pages_viewed": random.randint(1, 3),
                    "property_views": random.randint(0, 1),
                    "repeat_visits": 0,
                    "time_on_listing_sec": random.randint(10, 50),
                    "saved_properties": 0,
                    "emi_calc_uses": 0,
                    "loan_eligibility_checks": 0,
                    "document_uploads": 0,
                    "brochure_downloads": 0,
                    "site_visit_clicks": 0,
                    "whatsapp_replies": 0,
                    "email_clicks": 0,
                    "days_since_last_activity": random.randint(10, 25),
                    "vertical": vertical,
                }
                stage = random.choice(["New", "Lost"])

            scored = score_lead_features(feats)
            budget_min = round(random.uniform(4.5, 14.0), 1) * 1e7
            budget_max = round(budget_min + random.uniform(2.0, 10.0) * 1e7, 0)
            last_act = datetime.utcnow() - timedelta(days=feats["days_since_last_activity"], hours=random.randint(0, 12))

            lead = Lead(
                lead_code=f"AE-{10000 + i}",
                vertical=vertical,
                full_name=f"{first} {last}",
                email=mask_email(first, last, i),
                phone=mask_phone(i),
                city=f"{locality}, {city}",
                city_tier="Tier 1",
                occupation=f"{random.choice(OCCUPATIONS)} · {prop_type}",
                income_band=random.choice(INCOME_BANDS),
                budget_min=budget_min,
                budget_max=budget_max,
                source_channel=source,
                pipeline_stage=stage,
                current_score=scored["score"],
                current_tier=scored["tier"],
                assigned_agent_id=random.choice(agent_ids),
                last_activity_at=last_act,
                created_at=last_act - timedelta(days=random.randint(3, 21)),
            )
            session.add(lead)
            await session.flush()

            # Add 3 historical score points + sample events for drawer chart & timeline
            base_s = max(10.0, round(scored["score"] - random.uniform(12, 28), 1))
            mid_s = max(12.0, round((base_s + scored["score"]) / 2.0, 1))
            for step_idx, (s_val, days_ago) in enumerate([(base_s, 10), (mid_s, 4), (scored["score"], feats["days_since_last_activity"])]):
                session.add(LeadScore(
                    lead_id=lead.id,
                    score=s_val,
                    tier=scored["tier"] if step_idx == 2 else ("Warm" if s_val >= 50 else "Cool"),
                    probability=round(s_val / 100.0, 4),
                    shap_top_drivers=scored["shap_drivers"],
                    model_version="1.0.5-prod",
                    calculated_at=datetime.utcnow() - timedelta(days=days_ago),
                ))

            for ev_type in (["property_view", "brochure_download"] + (["emi_calc", "site_visit_click"] if archetype in ("hot", "warm") else [])):
                session.add(LeadEvent(
                    lead_id=lead.id,
                    event_type=ev_type,
                    event_metadata={"locality": locality, "property_type": prop_type},
                    intent_weight=4.5,
                    timestamp=last_act - timedelta(hours=random.randint(1, 48)),
                ))

        await session.commit()
        print(f"Successfully seeded {n_leads_to_db} Indian luxury leads.")


if __name__ == "__main__":
    asyncio.run(seed_database_leads(400))
