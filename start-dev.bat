@echo off
echo ======================================================================
echo Starting GrowVia Full-Stack Application (Auth-First, Zero Dummy Users)
echo ======================================================================
echo.

start "GrowVia Backend (FastAPI)" cmd /k "cd backend && python -m uvicorn main:app --reload --port 8001"
start "GrowVia Frontend (Next.js)" cmd /k "cd frontend && npm run dev -- -p 3001"

echo Backend running on http://localhost:8001 (API Docs: http://localhost:8001/docs)
echo Frontend running on http://localhost:3001
echo.
echo Notice: Zero pre-seeded dummy users. Please create an account on http://localhost:3001
echo Verify your 6-digit OTP code and complete Onboarding to receive your 2 starting Sparks!
echo.
