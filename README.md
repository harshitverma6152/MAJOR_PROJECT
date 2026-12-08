# Aurelia Private Estates — LeadPulse AI

Predictive Lead Generation & Intent Scoring Platform for Luxury Real Estate & Finance.

## Quick Start (Single URL)

```powershell
npm run dev:all
```

Open **`http://localhost:3000`** in your browser. Next.js automatically proxies `/api/*`, `/health`, and `/docs` to the FastAPI backend (`127.0.0.1:8000`).

### Manual Seed (400 Indian Client Mandates)
```powershell
cd backend
python -c "import sys; sys.path.insert(0,'.'); sys.path.insert(0,'..'); import asyncio; from app.core.seed_users import seed_users; from data.seeds.seed_database import seed_database_leads; asyncio.run(seed_users()); asyncio.run(seed_database_leads(400))"
```

## Architecture
- **Frontend**: Next.js 14 (React 18, TypeScript, Tailwind CSS) — `Residences`, `Overview`, `Client Directory`, `Acquisition`, `Concierge Studio`, `Intent Simulator`, `Compliance`, and `ZYRA` voice/Hinglish advisor.
- **Backend**: FastAPI (Python 3.11) + async SQLAlchemy (`backend/leadpulse.db`) + WebSockets (`/ws/leads`).
- **Scoring & Explainability**: `ml/artifacts/leadpulse_production_model.joblib` with log-scaled intent scoring `round(100 * ln(1 + 20p) / ln(21), 1)` and plain-English SHAP drivers.
- **Notebook**: `LeadPulse_Notebook.ipynb` (data analysis, model comparison, fairness mitigation, per-vertical metrics, and artifact export).
