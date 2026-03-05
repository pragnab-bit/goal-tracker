@echo off
echo ========================================
echo   GoalPulse - WhatsApp Goal Tracker
echo ========================================
echo.

REM Check if .env exists
if not exist "backend\.env" (
  echo [!] backend\.env not found!
  echo [!] Copying .env.example to .env...
  copy backend\.env.example backend\.env
  echo [!] Please edit backend\.env with your Twilio credentials!
  echo [!] Then run this script again.
  pause
  exit /b 1
)

echo [1/2] Starting Backend Server...
start "GoalPulse Backend" cmd /k "cd backend && npm install && npm start"

timeout /t 3 /nobreak >nul

echo [2/2] Starting Frontend...
start "GoalPulse Frontend" cmd /k "cd frontend && npm install && npm run dev"

echo.
echo ========================================
echo  App starting up...
echo  Frontend: http://localhost:3000
echo  Backend:  http://localhost:3001
echo ========================================
echo.
pause
