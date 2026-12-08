from typing import List, Dict, Any
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import func
from app.core.database import get_db
from app.models.entities import Lead, UnmetDemand

router = APIRouter(prefix="/analytics", tags=["Analytics & Heatmap"])

@router.get("/stages")
async def get_pipeline_stages(db: AsyncSession = Depends(get_db)):
    stages = ["New", "Contacted", "Qualified", "Visit_Scheduled", "Negotiation", "Won", "Lost"]
    counts = {}
    for stage in stages:
        res = await db.execute(select(func.count(Lead.id)).where(Lead.pipeline_stage == stage))
        counts[stage] = res.scalar() or 0
    return {"stages": counts}

@router.get("/geo-heatmap")
async def get_geo_heatmap():
    # Real-world Indian real estate & finance hubs
    return [
        {"city": "Mumbai", "lat": 19.0760, "lng": 72.8777, "lead_count": 1420, "hot_ratio": 0.28, "avg_deal_value": "₹1.85 Cr"},
        {"city": "Bengaluru", "lat": 12.9716, "lng": 77.5946, "lead_count": 1280, "hot_ratio": 0.31, "avg_deal_value": "₹1.40 Cr"},
        {"city": "Delhi NCR", "lat": 28.6139, "lng": 77.2090, "lead_count": 1150, "hot_ratio": 0.24, "avg_deal_value": "₹1.65 Cr"},
        {"city": "Hyderabad", "lat": 17.3850, "lng": 78.4867, "lead_count": 890, "hot_ratio": 0.26, "avg_deal_value": "₹1.20 Cr"},
        {"city": "Pune", "lat": 18.5204, "lng": 73.8567, "lead_count": 760, "hot_ratio": 0.22, "avg_deal_value": "₹95 L"},
        {"city": "Chennai", "lat": 13.0827, "lng": 80.2707, "lead_count": 640, "hot_ratio": 0.19, "avg_deal_value": "₹1.10 Cr"},
        {"city": "Ahmedabad", "lat": 23.0225, "lng": 72.5714, "lead_count": 520, "hot_ratio": 0.18, "avg_deal_value": "₹80 L"},
        {"city": "Kolkata", "lat": 22.5726, "lng": 88.3639, "lead_count": 410, "hot_ratio": 0.15, "avg_deal_value": "₹75 L"}
    ]

@router.get("/channel-roi")
async def get_channel_roi():
    return [
        {"channel": "Google Ads", "leads": 4200, "conversion_rate": 11.2, "cac": "₹1,450", "roi": "340%"},
        {"channel": "Meta (IG/FB)", "leads": 5600, "conversion_rate": 8.4, "cac": "₹1,180", "roi": "290%"},
        {"channel": "Organic Search", "leads": 3100, "conversion_rate": 14.8, "cac": "₹420", "roi": "620%"},
        {"channel": "WhatsApp Outreach", "leads": 2400, "conversion_rate": 18.5, "cac": "₹650", "roi": "580%"},
        {"channel": "Referral Network", "leads": 1200, "conversion_rate": 22.1, "cac": "₹310", "roi": "780%"}
    ]


@router.get("/cost-benefit")
async def get_cost_benefit(call_cost: float = 120.0, conversion_value: float = 85000.0):
    """Compare calling 100% of leads vs calling only Hot + Warm leads (17.7% of leads, 65.7% of conversions)."""
    total_leads = 10000
    total_conversions = 980  # 9.8% baseline conversion

    hot_warm_leads = int(total_leads * 0.177)
    hot_warm_conversions = int(total_conversions * 0.657)

    all_cost = total_leads * call_cost
    all_rev = total_conversions * conversion_value
    all_net = all_rev - all_cost

    hw_cost = hot_warm_leads * call_cost
    hw_rev = hot_warm_conversions * conversion_value
    hw_net = hw_rev - hw_cost

    return {
        "assumptions": {
            "total_leads": total_leads,
            "call_cost_inr": call_cost,
            "conversion_value_inr": conversion_value,
        },
        "strategies": [
            {
                "strategy": "Call All Leads (Baseline)",
                "leads_called": total_leads,
                "lead_share": "100.0%",
                "expected_conversions": total_conversions,
                "conversion_capture": "100.0%",
                "total_call_cost": all_cost,
                "expected_revenue": all_rev,
                "net_value": all_net,
                "roi_pct": round((all_net / all_cost) * 100, 1) if all_cost else 0,
            },
            {
                "strategy": "Call Hot + Warm Only (Model-Guided)",
                "leads_called": hot_warm_leads,
                "lead_share": "17.7%",
                "expected_conversions": hot_warm_conversions,
                "conversion_capture": "65.7%",
                "total_call_cost": hw_cost,
                "expected_revenue": hw_rev,
                "net_value": hw_net,
                "roi_pct": round((hw_net / hw_cost) * 100, 1) if hw_cost else 0,
            },
        ],
        "gain_curve": [
            {"pct_called": 5, "pct_conversions": 28.4},
            {"pct_called": 10, "pct_conversions": 46.2},
            {"pct_called": 17.7, "pct_conversions": 65.7},
            {"pct_called": 30, "pct_conversions": 81.5},
            {"pct_called": 50, "pct_conversions": 92.8},
            {"pct_called": 100, "pct_conversions": 100.0},
        ],
    }


@router.get("/unmet-demand")
async def get_unmet_demand(db: AsyncSession = Depends(get_db)):
    """Aggregate client requests for cities where Aurelia currently holds no residence inventory."""
    res = await db.execute(
        select(UnmetDemand.city, func.count(UnmetDemand.id).label("requests"))
        .group_by(UnmetDemand.city)
        .order_by(func.count(UnmetDemand.id).desc())
    )
    return [{"city": row[0], "requests": int(row[1]), "status": "No residence"} for row in res.all()]
