# =====================================================================
# LeadPulse AI Windows PowerShell Dev Runner
# Single command launch for Backend & Frontend
# =====================================================================

Write-Host "====================================================" -ForegroundColor Cyan
Write-Host "       LEADPULSE AI - STARTING LOCAL DEV STACK      " -ForegroundColor Yellow
Write-Host "====================================================" -ForegroundColor Cyan

# Resolve Python 3.11 executable
$pythonExe = "C:\Users\glaun\AppData\Local\Programs\Python\Python311\python.exe"
if (-not (Test-Path $pythonExe)) {
    $pythonExe = "python"
}

# 1. Seed Initial Accounts and Leads in backend/leadpulse.db
Write-Host "`n[1/3] Verifying database schema and seeding default accounts & leads..." -ForegroundColor Green
Push-Location "$PWD/backend"
& $pythonExe -c "
import sys; sys.path.insert(0, '.')
sys.path.insert(0, '..')
import asyncio
from app.core.seed_users import seed_users
from data.seeds.seed_database import seed_database_leads
asyncio.run(seed_users())
asyncio.run(seed_database_leads(400))
"
Pop-Location

# 2. Start Backend API
Write-Host "`n[2/3] Starting FastAPI backend on http://localhost:8000..." -ForegroundColor Green
$backendJob = Start-Job -ScriptBlock {
    Set-Location -Path $using:PWD/backend
    & $using:pythonExe -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
}

# 3. Start Frontend Dev Server
Write-Host "`n[3/3] Starting Next.js frontend on http://localhost:3000..." -ForegroundColor Green
$frontendJob = Start-Job -ScriptBlock {
    Set-Location -Path $using:PWD/frontend
    npm run dev
}

Write-Host "`n====================================================" -ForegroundColor Cyan
Write-Host " LeadPulse AI is live!" -ForegroundColor Green
Write-Host " - Frontend UI: http://localhost:3000" -ForegroundColor White
Write-Host " - API Docs:    http://localhost:8000/docs" -ForegroundColor White
Write-Host " - WebSockets:  ws://localhost:8000/ws/leads" -ForegroundColor White
Write-Host "====================================================" -ForegroundColor Cyan
Write-Host "Press Ctrl+C to terminate services."

try {
    while ($true) {
        Start-Sleep -Seconds 2
    }
}
finally {
    Write-Host "`nStopping background services..." -ForegroundColor Red
    Stop-Job $backendJob -ErrorAction SilentlyContinue
    Remove-Job $backendJob -ErrorAction SilentlyContinue
    Stop-Job $frontendJob -ErrorAction SilentlyContinue
    Remove-Job $frontendJob -ErrorAction SilentlyContinue
    Write-Host "All LeadPulse AI services terminated." -ForegroundColor Gray
}
