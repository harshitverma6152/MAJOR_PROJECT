from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.core.database import get_db
from app.models.entities import Lead, LeadEvent, LeadScore
from app.schemas.schemas import LeadEventCreate, LeadEventResponse
from app.core.ws_manager import ws_manager

router = APIRouter(prefix="/events", tags=["Events"])

EVENT_INTENT_WEIGHTS = {
    "page_view": 0.5,
    "property_view": 1.2,
    "repeat_visit": 2.5,
    "saved_property": 4.0,
    "emi_calc": 6.5,
    "loan_eligibility_check": 8.0,
    "document_upload": 12.0,
    "brochure_download": 4.5,
    "site_visit_click": 10.0,
    "whatsapp_reply": 7.0,
    "email_click": 3.0,
    "chat_message": 5.0
}

@router.post("", response_model=LeadEventResponse, status_code=status.HTTP_201_CREATED)
async def ingest_event(event_in: LeadEventCreate, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Lead).where(Lead.id == event_in.lead_id))
    lead = result.scalar_one_or_none()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    
    weight = EVENT_INTENT_WEIGHTS.get(event_in.event_type, 1.0)
    new_event = LeadEvent(
        lead_id=event_in.lead_id,
        event_type=event_in.event_type,
        event_metadata=event_in.event_metadata,
        intent_weight=weight,
        timestamp=datetime.utcnow()
    )
    db.add(new_event)

    # Dynamic real-time re-scoring
    score_increment = weight * 1.5
    new_score = min(99.0, max(5.0, lead.current_score + score_increment))
    lead.current_score = round(new_score, 1)

    # Re-evaluate Tier
    if lead.current_score >= 80:
        lead.current_tier = "Hot"
    elif lead.current_score >= 50:
        lead.current_tier = "Warm"
    elif lead.current_score >= 25:
        lead.current_tier = "Cool"
    else:
        lead.current_tier = "Cold"
    
    lead.last_activity_at = datetime.utcnow()
    
    # Save score record
    score_record = LeadScore(
        lead_id=lead.id,
        score=lead.current_score,
        tier=lead.current_tier,
        probability=round(lead.current_score / 100.0, 4),
        shap_top_drivers=[
            {"feature": f"recent_{event_in.event_type}", "impact": f"+{round(score_increment, 1)}", "direction": "positive"}
        ],
        model_version="v1.0.0"
    )
    db.add(score_record)

    await db.commit()
    await db.refresh(new_event)

    # Broadcast event and updated score to WebSockets
    await ws_manager.broadcast_json({
        "type": "LIVE_EVENT",
        "data": {
            "lead_id": lead.id,
            "lead_name": lead.full_name,
            "lead_code": lead.lead_code,
            "event_type": event_in.event_type,
            "new_score": lead.current_score,
            "new_tier": lead.current_tier,
            "timestamp": new_event.timestamp.isoformat()
        }
    })

    return new_event


@router.post("/simulate-one")
async def simulate_live_event(db: AsyncSession = Depends(get_db)):
    """Trigger a realistic behavioral event on a random lead and broadcast over WebSocket."""
    import random
    res = await db.execute(select(Lead).limit(50))
    leads = res.scalars().all()
    if not leads:
        raise HTTPException(status_code=404, detail="No leads available to simulate")

    lead = random.choice(leads)
    event_type = random.choice(["emi_calc", "site_visit_click", "document_upload", "brochure_download", "whatsapp_reply"])
    req = LeadEventCreate(lead_id=lead.id, event_type=event_type, event_metadata={"source": "live_demo"})
    await ingest_event(req, db)
    return {
        "lead_id": lead.id,
        "lead_name": lead.full_name,
        "event_type": event_type,
        "new_score": lead.current_score,
        "new_tier": lead.current_tier,
    }
