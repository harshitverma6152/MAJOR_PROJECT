import asyncio
import os
import sys
import random
from datetime import datetime

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "backend")))

from app.core.database import AsyncSessionLocal
from app.models.entities import Lead, LeadEvent, LeadScore
from app.core.ws_manager import ws_manager
from sqlalchemy.future import select

EVENT_TYPES_POOL = [
    {"type": "emi_calc", "weight": 6.5, "delta": 8.0},
    {"type": "property_view", "weight": 1.2, "delta": 2.5},
    {"type": "saved_property", "weight": 4.0, "delta": 6.0},
    {"type": "brochure_download", "weight": 4.5, "delta": 5.5},
    {"type": "site_visit_click", "weight": 10.0, "delta": 14.0},
    {"type": "loan_eligibility_check", "weight": 8.0, "delta": 11.0},
    {"type": "whatsapp_reply", "weight": 7.0, "delta": 9.5}
]

async def simulate_live_events(interval_sec: float = 4.0, max_iterations: int = 500):
    """
    Simulates real-time inbound behavioral events from web, app, and calculators,
    updating scores and broadcasting live updates to connected frontends via WebSocket.
    """
    print(f"Starting Live Event Simulator (interval: {interval_sec}s)...")
    async with AsyncSessionLocal() as session:
        result = await session.execute(select(Lead).order_by(Lead.last_activity_at.desc()).limit(30))
        leads = result.scalars().all()
        if not leads:
            print("No leads found in database to simulate events for.")
            return

        for iteration in range(max_iterations):
            lead = random.choice(leads)
            event_choice = random.choice(EVENT_TYPES_POOL)

            # Ingest event
            new_event = LeadEvent(
                lead_id=lead.id,
                event_type=event_choice["type"],
                intent_weight=event_choice["weight"],
                event_metadata={"source": "simulator", "session_dwell": random.randint(30, 240)},
                timestamp=datetime.utcnow()
            )
            session.add(new_event)

            # Recalculate score dynamically
            lead.current_score = min(99.0, max(10.0, round(lead.current_score + event_choice["delta"], 1)))
            if lead.current_score >= 80:
                lead.current_tier = "Hot"
            elif lead.current_score >= 50:
                lead.current_tier = "Warm"
            elif lead.current_score >= 25:
                lead.current_tier = "Cool"
            else:
                lead.current_tier = "Cold"
            
            lead.last_activity_at = datetime.utcnow()

            score_record = LeadScore(
                lead_id=lead.id,
                score=lead.current_score,
                tier=lead.current_tier,
                probability=round(lead.current_score / 100.0, 4),
                shap_top_drivers=[
                    {"feature": event_choice["type"], "impact": f"+{event_choice['delta']}", "direction": "positive"}
                ],
                model_version="v1.0.0"
            )
            session.add(score_record)
            await session.commit()

            # Broadcast over WebSocket
            payload = {
                "type": "LIVE_SIMULATOR_EVENT",
                "data": {
                    "lead_id": lead.id,
                    "lead_name": lead.full_name,
                    "lead_code": lead.lead_code,
                    "event_type": event_choice["type"],
                    "new_score": lead.current_score,
                    "new_tier": lead.current_tier,
                    "timestamp": datetime.utcnow().isoformat()
                }
            }
            await ws_manager.broadcast_json(payload)
            print(f"[{datetime.utcnow().strftime('%H:%M:%S')}] Pushed {event_choice['type']} for {lead.full_name} -> New Score: {lead.current_score} ({lead.current_tier})")
            await asyncio.sleep(interval_sec)

if __name__ == "__main__":
    asyncio.run(simulate_live_events(interval_sec=3.0))
