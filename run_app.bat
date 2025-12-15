@echo off
echo ===================================================
echo   FARM ASSIST PRO - GOVT EDITION (Starting Up...)
echo ===================================================

echo [1/4] Cleaning up old processes...
taskkill /F /IM node.exe >nul 2>&1
timeout /t 2 >nul

echo [2/4] Starting Backend Server (Port 5000)...
start "FarmAssist Backend" cmd /k "cd backend && npm install && node index.js"
timeout /t 5 >nul

echo [3/4] Starting Frontend Server (Port 3005)...
start "FarmAssist Frontend" cmd /k "cd frontend && npm install && npm run dev"
timeout /t 8 >nul

echo [4/4] Opening App in Browser...
start http://localhost:3005

echo.
echo SUCCESS! The app is running.
echo Please leave the two black windows open.
pause
