Write-Host "======================================================================" -ForegroundColor Green
Write-Host "Starting GrowVia Full-Stack Application (Auth-First, Zero Dummy Users)" -ForegroundColor Green
Write-Host "======================================================================" -ForegroundColor Green
Write-Host ""

Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd backend; python -m uvicorn main:app --reload --port 8001"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd frontend; npm run dev -- -p 3001"

Write-Host "Backend running on http://localhost:8001 (API Docs: http://localhost:8001/docs)" -ForegroundColor Cyan
Write-Host "Frontend running on http://localhost:3001" -ForegroundColor Cyan
Write-Host ""
Write-Host "Notice: Zero pre-seeded dummy users. Create an account on http://localhost:3001" -ForegroundColor Yellow
Write-Host "Verify your 6-digit OTP code and complete Onboarding to claim 2 Sparks!" -ForegroundColor Yellow
