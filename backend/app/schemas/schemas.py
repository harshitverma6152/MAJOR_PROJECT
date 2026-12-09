from typing import Optional, List, Dict, Any
from datetime import datetime
from pydantic import BaseModel, EmailStr, Field, ConfigDict

# User Schemas
class UserBase(BaseModel):
    email: EmailStr
    full_name: str
    role: str = "agent"  # admin, sales_manager, agent

class UserCreate(UserBase):
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(UserBase):
    id: str
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse

# Lead Event Schemas
class LeadEventCreate(BaseModel):
    lead_id: str
    event_type: str
    event_metadata: Dict[str, Any] = Field(default_factory=dict)
    intent_weight: float = 1.0

class LeadEventResponse(BaseModel):
    id: str
    lead_id: str
    event_type: str
    event_metadata: Dict[str, Any]
    intent_weight: float
    timestamp: datetime

    class Config:
        from_attributes = True

# Lead Score Schemas
class SHAPDriver(BaseModel):
    feature: str
    impact: float
    direction: str  # positive, negative
    description: str

class LeadScoreResponse(BaseModel):
    id: str
    lead_id: str
    score: float
    tier: str
    probability: float
    shap_top_drivers: List[Dict[str, Any]]
    model_version: str
    calculated_at: datetime

    class Config:
        from_attributes = True

# Lead Schemas
class LeadBase(BaseModel):
    vertical: str = "real_estate"
    segment: Optional[str] = "Luxury Residential"
    full_name: str
    email: str
    phone: str
    city: str
    city_tier: str = "Tier 1"
    occupation: Optional[str] = None
    income_band: Optional[str] = None
    budget_min: float = 0.0
    budget_max: float = 0.0
    budget_readiness: Optional[str] = "ready"
    purchase_timeframe: Optional[str] = "immediate"
    source_channel: str = "Website"
    website: Optional[str] = None
    views_count: int = 0
    campaign_id: Optional[str] = None
    pipeline_stage: str = "New"

class LeadCreate(LeadBase):
    current_score: Optional[float] = None
    current_tier: Optional[str] = None


class LeadScoringBase(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    email: str = Field(min_length=5, max_length=180)
    phone: str = ""
    segment: str = "Real Estate"
    source: str = "Website"
    budget: float = Field(default=0, ge=0)
    views: int = Field(default=0, ge=0)
    emi_uses: int = Field(default=0, ge=0)
    email_opens: int = Field(default=0, ge=0)
    call_responded: bool = False
    timeframe: str = "Exploring"
    intent: str = "Interested"
    status: str = "New"


class LeadScoringOut(LeadScoringBase):
    id: int = 0
    score: int
    temperature: str
    recommendation: str
    breakdown: Dict[str, int] = Field(default_factory=dict)
    model_config = ConfigDict(from_attributes=True)

class LeadUpdate(BaseModel):
    pipeline_stage: Optional[str] = None
    assigned_agent_id: Optional[str] = None
    current_score: Optional[float] = None
    current_tier: Optional[str] = None

class LeadResponse(LeadBase):
    id: str
    lead_code: str
    current_score: float
    current_tier: str
    assigned_agent_id: Optional[str]
    last_activity_at: datetime
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class LeadDetailResponse(LeadResponse):
    recent_events: List[LeadEventResponse] = []
    latest_score: Optional[LeadScoreResponse] = None

# Scoring & Simulator Schemas
class WhatIfRequest(BaseModel):
    vertical: str = "real_estate"
    pages_viewed: int = 5
    property_views: int = 3
    repeat_visits: int = 1
    time_on_listing_sec: int = 120
    saved_properties: int = 0
    emi_calc_uses: int = 0
    loan_eligibility_checks: int = 0
    document_uploads: int = 0
    brochure_downloads: int = 0
    site_visit_clicks: int = 0
    email_clicks: int = 0
    whatsapp_replies: int = 0
    days_since_last_activity: int = 1

class WhatIfResponse(BaseModel):
    score: float
    tier: str
    probability: float
    shap_drivers: List[Dict[str, Any]]
    recommendation: str

# Agent Chat Schemas
class ChatMessageRequest(BaseModel):
    lead_id: str
    message: str
    channel: str = "web_chat"

class ChatMessageResponse(BaseModel):
    response: str
    sentiment: str
    qualification_status: Dict[str, Any]
    compliance_passed: bool
    action_taken: Optional[str] = None
    updated_score: Optional[float] = None
