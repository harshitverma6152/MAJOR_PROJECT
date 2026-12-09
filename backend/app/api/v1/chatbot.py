import time
from collections import defaultdict
from typing import List, Optional, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel, Field
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.services.zyra_agent import run_zyra_agent

router = APIRouter(prefix="/chatbot", tags=["ZYRA Advisor"])

_RATE_LIMIT_BUCKET: Dict[str, List[float]] = defaultdict(list)


class ChatTurn(BaseModel):
    role: str
    content: str


class ProjectChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=2000)
    history: List[ChatTurn] = Field(default_factory=list)
    active_view: Optional[str] = None
    lead_id: Optional[str] = None
    offline_force: bool = False


class ProjectChatResponse(BaseModel):
    reply: str
    provider: str
    model: str
    offline_mode: bool = False
    sources: List[str] = Field(default_factory=list)
    cards: List[Dict[str, Any]] = Field(default_factory=list)
    booking_card: Optional[Dict[str, Any]] = None
    handoff: bool = False
    compliance_blocked: bool = False
    intent: str = "search"
    updated_score: Optional[float] = None
    updated_tier: Optional[str] = None


@router.post("/ask", response_model=ProjectChatResponse)
async def ask_project_chatbot(
    req: ProjectChatRequest,
    request: Request,
    db: AsyncSession = Depends(get_db),
):
    client_ip = request.client.host if request.client else "local"
    now = time.time()
    recent = [t for t in _RATE_LIMIT_BUCKET[client_ip] if now - t < 60.0]
    if len(recent) >= 120:
        raise HTTPException(status_code=429, detail="Rate limit exceeded. Please wait a moment.")
    recent.append(now)
    _RATE_LIMIT_BUCKET[client_ip] = recent

    return await run_zyra_agent(
        db=db,
        message=req.message,
        history=[{"role": h.role, "content": h.content} for h in req.history],
        lead_id=req.lead_id,
        offline_force=req.offline_force,
    )
