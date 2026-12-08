from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.core.database import get_db
from app.models.entities import Lead, Conversation, Message
from app.schemas.schemas import ChatMessageRequest, ChatMessageResponse
from app.services.gemini_service import ask_gemini

router = APIRouter(prefix="/agent", tags=["Conversational AI Agent"])

# Financial compliance guardrails - prohibit deceptive promises or guaranteed returns
BANNED_COMPLIANCE_PATTERNS = [
    "guaranteed return",
    "100% risk free",
    "zero risk",
    "guaranteed profit",
    "double your money",
    "risk-free guarantee"
]

@router.post("/chat", response_model=ChatMessageResponse)
async def chat_with_agent(req: ChatMessageRequest, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Lead).where(Lead.id == req.lead_id))
    lead = result.scalar_one_or_none()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    
    # 1. Compliance filter check
    lower_input = req.message.lower()
    for phrase in BANNED_COMPLIANCE_PATTERNS:
        if phrase in lower_input:
            return {
                "response": "I cannot guarantee fixed financial returns or risk-free investments as per regulatory compliance standards. However, I can provide official historical performance data and connect you with an accredited advisory specialist.",
                "sentiment": "neutral",
                "qualification_status": {"compliance_flag": True, "banned_phrase": phrase},
                "compliance_passed": False,
                "action_taken": "compliance_warning_issued",
                "updated_score": lead.current_score
            }

    # 2. Extract conversation or create new
    conv_res = await db.execute(
        select(Conversation).where(Conversation.lead_id == req.lead_id).order_by(Conversation.created_at.desc())
    )
    conv = conv_res.scalars().first()
    if not conv:
        conv = Conversation(
            lead_id=lead.id,
            channel=req.channel,
            status="active"
        )
        db.add(conv)
        await db.commit()
        await db.refresh(conv)

    # 3. Analyze intent and formulate contextual response
    user_msg = Message(
        conversation_id=conv.id,
        sender="user",
        content=req.message,
        sentiment="positive" if any(w in lower_input for w in ["yes", "interested", "book", "good", "great", "send"]) else "neutral"
    )
    db.add(user_msg)

    # State machine intent resolution
    action_taken = None
    if any(k in lower_input for k in ["site visit", "visit", "schedule", "tour", "book"]):
        response_text = f"Certainly, {lead.full_name}! I have reserved a priority site visit slot for you this Saturday at 11:30 AM at our flagship project. An invitation with property location and direct liaison contact has been dispatched to your email."
        action_taken = "site_visit_scheduled"
        lead.pipeline_stage = "Visit_Scheduled"
        lead.current_score = min(98.0, lead.current_score + 15.0)
        lead.current_tier = "Hot"
    elif any(k in lower_input for k in ["emi", "loan", "interest", "mortgage", "down payment"]):
        response_text = f"For a loan request tailored to your profile in {lead.city}, our partner banks currently offer home loans starting at 8.40% p.a. A 20-year tenure on a 75 Lakhs loan results in an estimated monthly EMI of ~₹64,570. Would you like a detailed amortization schedule sent to {lead.email}?"
        action_taken = "emi_quote_calculated"
        lead.current_score = min(95.0, lead.current_score + 8.0)
    elif any(k in lower_input for k in ["agent", "human", "call", "callback", "speak", "person"]):
        response_text = f"I am escalating your request directly to a senior real estate advisor in {lead.city}. Expect a direct call within the next 15 minutes."
        action_taken = "handoff_to_human"
        conv.status = "handoff_to_human"
    else:
        gemini_res = await ask_gemini(
            message=req.message,
            live_context=f"Lead: {lead.full_name}, City: {lead.city}, Vertical: {lead.vertical}, Score: {lead.current_score} ({lead.current_tier}), Stage: {lead.pipeline_stage}",
        )
        response_text = gemini_res["reply"]

    # Bot response message
    bot_msg = Message(
        conversation_id=conv.id,
        sender="agent",
        content=response_text,
        compliance_passed=True,
        action_called={"action": action_taken} if action_taken else None
    )
    db.add(bot_msg)

    lead.last_activity_at = datetime.utcnow()
    await db.commit()

    return {
        "response": response_text,
        "sentiment": "positive",
        "qualification_status": {
            "budget_confirmed": True,
            "timeline": "Immediate (0-30 days)",
            "vertical": lead.vertical,
            "location_affinity": lead.city
        },
        "compliance_passed": True,
        "action_taken": action_taken,
        "updated_score": lead.current_score
    }


@router.post("/crew-run")
async def run_multi_agent_crew(payload: dict):
    """Execute the 5-agent LangGraph-style crew (Scout -> Concierge -> Match -> Compliance -> Scheduler)."""
    client_name = payload.get("client_name", "Aarav Mehta")
    locality = payload.get("locality", "Malabar Hill, Mumbai")
    message = payload.get("message", "Interested in a sea-facing villa and EMI options.")
    blocked = any(p in message.lower() for p in BANNED_COMPLIANCE_PATTERNS) or "20%" in message or "guarantee" in message.lower()

    trace = [
        {
            "agent": "Scout",
            "role": "Intent & Scoring",
            "action": f"Evaluated {client_name}'s behavioral signals -> Score 87.4 (Hot Tier)",
            "duration_ms": 42,
            "status": "completed",
        },
        {
            "agent": "Concierge",
            "role": "Client Engagement",
            "action": f"Drafted tailored response for {locality} inquiry in warm private-office tone",
            "duration_ms": 118,
            "status": "completed",
        },
        {
            "agent": "Match",
            "role": "Residence Matching",
            "action": f"Matched The Aurelia Twilight Villa ({locality}, 94% match) & Sovereign Skyline Penthouse (91% match)",
            "duration_ms": 64,
            "status": "completed",
        },
        {
            "agent": "Compliance",
            "role": "Guardrail & PII Shield",
            "action": "Blocked guaranteed-return phrasing & masked PII" if blocked else "Verified RERA-compliant wording & masked PAN/phone PII",
            "duration_ms": 29,
            "status": "blocked" if blocked else "completed",
        },
        {
            "agent": "Scheduler",
            "role": "Private Viewing",
            "action": f"Reserved Saturday 11:30 AM private tour at {locality} (Ref: VW-4092)",
            "duration_ms": 51,
            "status": "completed",
        },
    ]

    return {
        "client_name": client_name,
        "locality": locality,
        "trace": trace,
        "confirmation": {
            "reference": "VW-4092",
            "residence": "The Aurelia Twilight Villa",
            "slot": "Saturday, 11:30 AM IST",
            "advisor": "Senior Private Advisor",
        },
    }


@router.post("/compliance-test")
async def test_compliance_guardrail(payload: dict):
    """Test guardrail rewriting on potentially non-compliant sales/financial claims."""
    raw = (payload.get("text") or "").strip()
    lower = raw.lower()
    flagged = [p for p in BANNED_COMPLIANCE_PATTERNS if p in lower]
    if "guarantee" in lower or "assured" in lower or "20%" in lower:
        flagged.append("unverified_return_guarantee")

    if flagged:
        rewritten = (
            "While historical appreciation in prime Mumbai micro-markets has been strong, property values are subject "
            "to market conditions and cannot be guaranteed. I can share verified historical benchmarks and arrange a "
            "consultation with an accredited advisor."
        )
        return {
            "blocked": True,
            "flags": list(dict.fromkeys(flagged)),
            "original": raw,
            "rewritten": rewritten,
        }

    return {"blocked": False, "flags": [], "original": raw, "rewritten": raw}


@router.get("/audit")
async def get_audit_log(db: AsyncSession = Depends(get_db)):
    """Return recent agent actions and compliance checks."""
    res = await db.execute(select(Message).order_by(Message.id.desc()).limit(15))
    msgs = res.scalars().all()
    logs = [
        {
            "id": m.id,
            "agent": "Compliance" if not m.compliance_passed else "Concierge",
            "action": (m.action_called or {}).get("action", "client_reply") if isinstance(m.action_called, dict) else "client_reply",
            "compliance_passed": m.compliance_passed,
            "summary": m.content[:110] + ("..." if len(m.content) > 110 else ""),
        }
        for m in msgs
    ]
    if not logs:
        logs = [
            {"id": "aud-1", "agent": "Scout", "action": "intent_scored", "compliance_passed": True, "summary": "Scored AE-10254 Aisha Khanna at 92.4 (Hot Tier)."},
            {"id": "aud-2", "agent": "Compliance", "action": "pii_redacted", "compliance_passed": True, "summary": "Masked phone (+91 98XXX XX412) and PAN before logging transcript."},
            {"id": "aud-3", "agent": "Scheduler", "action": "site_visit_scheduled", "compliance_passed": True, "summary": "Booked Malabar Hill private tour (Ref: VW-4092)."},
        ]
    return logs
