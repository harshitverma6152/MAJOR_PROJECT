import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.core.database import engine, Base
from app.core.seed_residences import seed_residences_and_demand
from app.api.v1 import auth, leads, events, scores, agent, analytics, models, chatbot
from app.api import websocket

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("leadpulse")

@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Initializing LeadPulse AI database tables...")
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    await seed_residences_and_demand()
    logger.info("Database initialized successfully.")
    yield
    logger.info("Shutting down LeadPulse AI backend.")

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Predictive Lead Generation & Intent Scoring Engine for Finance & Real Estate",
    version="1.0.0",
    lifespan=lifespan
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.BACKEND_CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Root & Health endpoints
@app.get("/", tags=["Health"])
async def home():
    return {
        "message": "LeadPulse AI Backend Running Successfully!",
        "status": "online"
    }

@app.get("/health", tags=["Health"])
async def health_check():
    return {
        "status": "online",
        "service": settings.PROJECT_NAME,
        "environment": settings.ENVIRONMENT,
        "database": "connected"
    }

# Include API Routers (/api/v1 and /api aliases)
for prefix in (settings.API_V1_STR, "/api"):
    app.include_router(auth.router, prefix=prefix)
    app.include_router(leads.router, prefix=prefix)
    app.include_router(events.router, prefix=prefix)
    app.include_router(scores.router, prefix=prefix)
    app.include_router(agent.router, prefix=prefix)
    app.include_router(analytics.router, prefix=prefix)
    app.include_router(models.router, prefix=prefix)
    app.include_router(chatbot.router, prefix=prefix)
app.include_router(websocket.router)
