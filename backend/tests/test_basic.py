import pytest
from httpx import AsyncClient, ASGITransport
from app.main import app

@pytest.mark.asyncio
async def test_health_check():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        response = await ac.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "online"
    assert data["service"] == "LeadPulse AI"

@pytest.mark.asyncio
async def test_what_if_simulator():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        payload = {
            "vertical": "real_estate",
            "pages_viewed": 10,
            "property_views": 6,
            "repeat_visits": 3,
            "time_on_listing_sec": 300,
            "saved_properties": 2,
            "emi_calc_uses": 4,
            "loan_eligibility_checks": 1,
            "document_uploads": 1,
            "brochure_downloads": 2,
            "site_visit_clicks": 1,
            "email_clicks": 2,
            "whatsapp_replies": 2,
            "days_since_last_activity": 0
        }
        response = await ac.post("/api/v1/scores/what-if", json=payload)
    assert response.status_code == 200
    res = response.json()
    assert res["score"] >= 80.0
    assert res["tier"] == "Hot"
    assert len(res["shap_drivers"]) > 0

@pytest.mark.asyncio
async def test_model_metrics():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        response = await ac.get("/api/v1/models/metrics")
    assert response.status_code == 200
    data = response.json()
    assert "active_model" in data
    assert data["active_model"]["roc_auc"] > 0.85
