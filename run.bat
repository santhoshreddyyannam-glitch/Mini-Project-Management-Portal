@echo off
title o2h Task Management Portal Launcher
echo ====================================================================
echo           o2h Task Management Portal Launcher
echo ====================================================================
echo.

:: Ensure we are in the correct directory
cd /d "%~dp0"

echo [1/3] Launching Local MySQL Server on port 3306...
:: Start mysqld minimized so it doesn't clutter the screen
start "o2h Task Portal - MySQL Database" /min "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysqld.exe" --datadir="%CD%\mysql-data" --port=3306 --console
timeout /t 3 /nobreak > nul

echo [2/3] Starting Express API Backend (Port 5000)...
cd backend
start "o2h Task Portal - Backend API" cmd /k "npm start"
cd ..
timeout /t 2 /nobreak > nul

echo [3/3] Launching React Frontend (Vite on Port 5173)...
cd frontend
start "o2h Task Portal - Frontend React" cmd /k "npm run dev"
cd ..

echo.
echo ====================================================================
echo  All services have been started successfully!
echo.
echo  - Database Engine: MySQL (localhost:3306, password-less root)
echo  - Backend Service: Express REST API (http://localhost:5000)
echo  - Frontend Interface: React + Vite (http://localhost:5173)
echo ====================================================================
echo.
pause
