@echo off
echo ===========================================
echo   FARM ASSIST PRO - RECOVERY MODE
echo ===========================================

echo [1/3] Clearing previous errors...
taskkill /F /IM node.exe >nul 2>&1
timeout /t 2 >nul

echo [2/3] Starting Backend (Port 5000)...
start "Backend" cmd /k "cd backend && npm install && node index.js"

echo [3/3] Starting Frontend (Port 3005)...
start "Frontend" cmd /k "cd frontend && npm install && npm run dev"
timeout /t 5 >nul

echo Opening App...
start http://localhost:3005
