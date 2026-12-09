import uuid
from datetime import datetime
from sqlalchemy import Column, String, Boolean, DateTime, Float, Integer, ForeignKey, Text, JSON
from sqlalchemy.orm import relationship
from app.core.database import Base

def generate_uuid():
    return str(uuid.uuid4())

class User(Base):
    __tablename__ = "users"

    id = Column(String(36), primary_key=True, default=generate_uuid, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    full_name = Column(String(255), nullable=False)
    role = Column(String(50), default="agent", nullable=False)  # admin, sales_manager, agent
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    leads = relationship("Lead", back_populates="assigned_agent")

class Lead(Base):
    __tablename__ = "leads"

    id = Column(String(36), primary_key=True, default=generate_uuid, index=True)
    lead_code = Column(String(50), unique=True, index=True, nullable=False)
    vertical = Column(String(50), nullable=False)  # real_estate, finance
    full_name = Column(String(255), nullable=False)
    email = Column(String(255), nullable=False, index=True)
    phone = Column(String(50), nullable=False)
    city = Column(String(100), nullable=False)
    city_tier = Column(String(50), default="Tier 1")  # Tier 1, Tier 2, Tier 3
    occupation = Column(String(100), nullable=True)
    income_band = Column(String(100), nullable=True)
    budget_min = Column(Float, default=0.0)
    budget_max = Column(Float, default=0.0)
    source_channel = Column(String(100), default="Website")  # Website, Google Ads, Meta, Organic, WhatsApp, Referral
    segment = Column(String(100), nullable=True, default="Luxury Residential")
    website = Column(String(255), nullable=True)
    budget_readiness = Column(String(50), nullable=True, default="ready")
    purchase_timeframe = Column(String(50), nullable=True, default="immediate")
    views_count = Column(Integer, default=0)
    campaign_id = Column(String(100), nullable=True)
    pipeline_stage = Column(String(50), default="New", index=True)  # New, Contacted, Qualified, Visit_Scheduled, Negotiation, Won, Lost
    current_score = Column(Float, default=0.0, index=True)  # 0 to 100
    current_tier = Column(String(50), default="Cold", index=True)  # Hot, Warm, Cool, Cold
    assigned_agent_id = Column(String(36), ForeignKey("users.id"), nullable=True)
    last_activity_at = Column(DateTime, default=datetime.utcnow)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    assigned_agent = relationship("User", back_populates="leads")
    events = relationship("LeadEvent", back_populates="lead", cascade="all, delete-orphan")
    scores = relationship("LeadScore", back_populates="lead", cascade="all, delete-orphan")
    conversations = relationship("Conversation", back_populates="lead", cascade="all, delete-orphan")

class LeadEvent(Base):
    __tablename__ = "lead_events"

    id = Column(String(36), primary_key=True, default=generate_uuid, index=True)
    lead_id = Column(String(36), ForeignKey("leads.id"), nullable=False, index=True)
    event_type = Column(String(100), nullable=False, index=True)  # page_view, emi_calc, brochure_download, etc.
    event_metadata = Column(JSON, default=dict)
    intent_weight = Column(Float, default=1.0)
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)

    lead = relationship("Lead", back_populates="events")

class LeadScore(Base):
    __tablename__ = "lead_scores"

    id = Column(String(36), primary_key=True, default=generate_uuid, index=True)
    lead_id = Column(String(36), ForeignKey("leads.id"), nullable=False, index=True)
    score = Column(Float, nullable=False)
    tier = Column(String(50), nullable=False)  # Hot, Warm, Cool, Cold
    probability = Column(Float, nullable=False)
    shap_top_drivers = Column(JSON, default=list)  # [{'feature': 'emi_calc_count', 'impact': '+15.2'}]
    model_version = Column(String(50), default="v1.0.0")
    calculated_at = Column(DateTime, default=datetime.utcnow, index=True)

    lead = relationship("Lead", back_populates="scores")

class Conversation(Base):
    __tablename__ = "conversations"

    id = Column(String(36), primary_key=True, default=generate_uuid, index=True)
    lead_id = Column(String(36), ForeignKey("leads.id"), nullable=False, index=True)
    channel = Column(String(50), default="web_chat")  # web_chat, whatsapp, email
    status = Column(String(50), default="active")  # active, handoff_to_human, closed
    overall_sentiment = Column(String(50), default="neutral")  # positive, neutral, negative
    extracted_qualification = Column(JSON, default=dict)
    summary = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    lead = relationship("Lead", back_populates="conversations")
    messages = relationship("Message", back_populates="conversation", cascade="all, delete-orphan")

class Message(Base):
    __tablename__ = "messages"

    id = Column(String(36), primary_key=True, default=generate_uuid, index=True)
    conversation_id = Column(String(36), ForeignKey("conversations.id"), nullable=False, index=True)
    sender = Column(String(50), nullable=False)  # user, agent, human_rep
    content = Column(Text, nullable=False)
    sentiment = Column(String(50), default="neutral")
    compliance_passed = Column(Boolean, default=True)
    action_called = Column(JSON, nullable=True)
    timestamp = Column(DateTime, default=datetime.utcnow)

    conversation = relationship("Conversation", back_populates="messages")


class Residence(Base):
    __tablename__ = "residences"

    id = Column(String(64), primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    city = Column(String(100), nullable=False, index=True)
    locality = Column(String(150), nullable=False)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    type = Column(String(64), nullable=False, index=True)  # villa, penthouse, chalet, mansion, residence
    bedrooms = Column(Integer, nullable=False)
    bathrooms = Column(Integer, nullable=False)
    area_sqft = Column(Integer, nullable=False)
    price_cr = Column(Float, nullable=False, index=True)
    amenities = Column(JSON, default=list)
    status = Column(String(50), default="Available")
    description = Column(Text, nullable=False)
    image = Column(String(255), nullable=False)


class UnmetDemand(Base):
    __tablename__ = "unmet_demand"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    city = Column(String(100), nullable=False, index=True)
    query_text = Column(Text, nullable=False)
    lead_id = Column(String(36), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)


class ViewingBooking(Base):
    __tablename__ = "viewing_bookings"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    reference = Column(String(32), nullable=False, unique=True)
    property_id = Column(String(64), nullable=False)
    property_name = Column(String(255), nullable=False)
    visit_date = Column(String(64), nullable=False)
    visit_time = Column(String(64), nullable=False)
    lead_id = Column(String(36), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)


class ClientPreference(Base):
    __tablename__ = "client_preferences"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    lead_id = Column(String(64), nullable=False, index=True)
    pref_key = Column(String(64), nullable=False)
    pref_value = Column(String(255), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

class ModelRegistry(Base):
    __tablename__ = "model_registry"

    id = Column(String(36), primary_key=True, default=generate_uuid, index=True)
    model_name = Column(String(100), nullable=False)
    model_type = Column(String(50), nullable=False)  # xgboost, lightgbm, stacking, logistic_regression
    version = Column(String(50), unique=True, nullable=False)
    roc_auc = Column(Float, default=0.0)
    pr_auc = Column(Float, default=0.0)
    f1_score = Column(Float, default=0.0)
    brier_score = Column(Float, default=0.0)
    hyperparameters = Column(JSON, default=dict)
    is_active = Column(Boolean, default=False)
    trained_at = Column(DateTime, default=datetime.utcnow)
