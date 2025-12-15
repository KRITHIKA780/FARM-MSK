@echo off
cls
echo ==========================================================
echo   FARM ASSIST PRO - FINAL GOVT EDITION (Port 4000)
echo ==========================================================

echo [1/5] Stopping all old servers...
taskkill /F /IM node.exe >nul 2>&1
timeout /t 2 >nul

echo [2/5] Starting Backend (Port 5000)...
start "FarmAssist Backend" cmd /k "cd backend && node index.js"
timeout /t 4 >nul

echo [3/5] Starting Frontend (Port 4000)...
start "FarmAssist Frontend" cmd /k "cd frontend && npm run dev"

echo [4/5] Waiting for startup...
timeout /t 10 >nul

echo [5/5] Launching Browser...
start http://localhost:4000

echo.
echo ==========================================================
echo   APP IS RUNNING!
echo   Please DO NOT close the black windows.
echo ==========================================================
pause
