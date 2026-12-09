from typing import List, Optional
import uuid
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import desc, func
from app.core.database import get_db
from app.models.entities import Lead, LeadEvent, LeadScore
from app.schemas.schemas import LeadCreate, LeadUpdate, LeadResponse, LeadDetailResponse
from app.core.ws_manager import ws_manager

router = APIRouter(prefix="/leads", tags=["Leads"])

@router.get("", response_model=List[LeadResponse])
async def list_leads(
    vertical: Optional[str] = None,
    tier: Optional[str] = None,
    stage: Optional[str] = None,
    search: Optional[str] = None,
    limit: int = Query(50, ge=1, le=500),
    offset: int = Query(0, ge=0),
    db: AsyncSession = Depends(get_db)
):
    query = select(Lead)
    if vertical:
        query = query.where(Lead.vertical == vertical)
    if tier:
        query = query.where(Lead.current_tier == tier)
    if stage:
        query = query.where(Lead.pipeline_stage == stage)
    if search:
        search_filter = f"%{search}%"
        query = query.where(
            (Lead.full_name.ilike(search_filter)) |
            (Lead.email.ilike(search_filter)) |
            (Lead.lead_code.ilike(search_filter)) |
            (Lead.city.ilike(search_filter))
        )
    
    query = query.order_by(desc(Lead.current_score), desc(Lead.last_activity_at)).offset(offset).limit(limit)
    result = await db.execute(query)
    return result.scalars().all()

@router.get("/summary/kpis")
async def get_kpis(db: AsyncSession = Depends(get_db)):
    total_leads_res = await db.execute(select(func.count(Lead.id)))
    total_leads = total_leads_res.scalar() or 0

    hot_leads_res = await db.execute(select(func.count(Lead.id)).where(Lead.current_tier == "Hot"))
    hot_leads = hot_leads_res.scalar() or 0

    warm_leads_res = await db.execute(select(func.count(Lead.id)).where(Lead.current_tier == "Warm"))
    warm_leads = warm_leads_res.scalar() or 0

    won_res = await db.execute(select(func.count(Lead.id)).where(Lead.pipeline_stage == "Won"))
    won_leads = won_res.scalar() or 0

    avg_score_res = await db.execute(select(func.avg(Lead.current_score)))
    avg_score = round(float(avg_score_res.scalar() or 0.0), 1)

    conversion_rate = round((won_leads / total_leads * 100), 2) if total_leads > 0 else 0.0

    return {
        "total_leads": total_leads,
        "hot_leads": hot_leads,
        "warm_leads": warm_leads,
        "won_leads": won_leads,
        "avg_score": avg_score,
        "conversion_rate": conversion_rate,
        "revenue_at_risk": "$142,500"
    }

@router.get("/queue/priority")
async def get_priority_queue(limit: int = Query(25, ge=1, le=100), db: AsyncSession = Depends(get_db)):
    """Priority queue ranked by 0.6*score + 0.2*recency + 0.2*deal_value."""
    res = await db.execute(select(Lead).limit(400))
    all_leads = res.scalars().all()
    now = datetime.utcnow()
    ranked = []
    for l in all_leads:
        days_ago = max(0.0, (now - (l.last_activity_at or now)).total_seconds() / 86400.0)
        recency_score = max(0.0, 100.0 - days_ago * 5.0)
        deal_cr = min(100.0, ((l.budget_max or 5e7) / 3e8) * 100.0)
        priority = round(0.6 * l.current_score + 0.2 * recency_score + 0.2 * deal_cr, 1)
        sla_mins = 15 if l.current_tier == "Hot" else (60 if l.current_tier == "Warm" else 240)
        nba = (
            "Immediate private advisor call" if l.current_tier == "Hot"
            else "Send curated residence dossier" if l.current_tier == "Warm"
            else "Enroll in weekly digest"
        )
        ranked.append({
            "id": l.id,
            "lead_code": l.lead_code,
            "full_name": l.full_name,
            "city": l.city,
            "vertical": l.vertical,
            "current_score": l.current_score,
            "current_tier": l.current_tier,
            "pipeline_stage": l.pipeline_stage,
            "budget_max": l.budget_max,
            "priority": priority,
            "sla_minutes": sla_mins,
            "next_best_action": nba,
        })
    ranked.sort(key=lambda x: x["priority"], reverse=True)
    return ranked[:limit]


@router.get("/{lead_id}")
async def get_lead(lead_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Lead).where(Lead.id == lead_id))
    lead = result.scalar_one_or_none()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    
    events_res = await db.execute(
        select(LeadEvent).where(LeadEvent.lead_id == lead_id).order_by(desc(LeadEvent.timestamp)).limit(20)
    )
    events = events_res.scalars().all()

    score_res = await db.execute(
        select(LeadScore).where(LeadScore.lead_id == lead_id).order_by(LeadScore.calculated_at.asc()).limit(15)
    )
    score_history = score_res.scalars().all()
    latest_score = score_history[-1] if score_history else None

    lead_dict = LeadResponse.from_orm(lead).dict()
    lead_dict["recent_events"] = [
        {"id": e.id, "lead_id": e.lead_id, "event_type": e.event_type, "event_metadata": e.event_metadata, "intent_weight": e.intent_weight, "timestamp": e.timestamp}
        for e in events
    ]
    lead_dict["latest_score"] = latest_score
    lead_dict["score_history"] = [
        {"score": s.score, "tier": s.tier, "calculated_at": s.calculated_at.isoformat()}
        for s in score_history
    ]
    return lead_dict

@router.post("", response_model=LeadResponse, status_code=status.HTTP_201_CREATED)
async def create_lead(lead_in: LeadCreate, db: AsyncSession = Depends(get_db)):
    lead_code = f"AE-{str(uuid.uuid4())[:6].upper()}"
    data = lead_in.dict()
    score = data.pop("current_score", None)
    tier = data.pop("current_tier", None)
    if score is None:
        score = 60.0
    if tier is None:
        tier = "Hot" if score >= 80 else ("Warm" if score >= 70 else "Cold")
    new_lead = Lead(
        **data,
        lead_code=lead_code,
        current_score=float(score),
        current_tier=tier,
    )
    db.add(new_lead)
    await db.commit()
    await db.refresh(new_lead)

    # Broadcast new lead over WebSockets
    await ws_manager.broadcast_json({
        "type": "NEW_LEAD",
        "data": {
            "id": new_lead.id,
            "lead_code": new_lead.lead_code,
            "full_name": new_lead.full_name,
            "vertical": new_lead.vertical,
            "current_score": new_lead.current_score,
            "current_tier": new_lead.current_tier,
            "city": new_lead.city
        }
    })
    return new_lead

@router.patch("/{lead_id}", response_model=LeadResponse)
async def update_lead(lead_id: str, lead_update: LeadUpdate, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Lead).where(Lead.id == lead_id))
    lead = result.scalar_one_or_none()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    
    update_data = lead_update.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(lead, field, value)
    lead.updated_at = datetime.utcnow()
    
    await db.commit()
    await db.refresh(lead)

    # Broadcast update
    await ws_manager.broadcast_json({
        "type": "LEAD_UPDATED",
        "data": {
            "id": lead.id,
            "pipeline_stage": lead.pipeline_stage,
            "current_score": lead.current_score,
            "current_tier": lead.current_tier
        }
    })
    return lead
