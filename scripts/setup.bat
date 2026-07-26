@echo off
title Workflow Builder - Setup
color 0A

echo ================================================
echo   Workflow Builder - Setup & Installation
echo ================================================
echo.

echo [1/4] Checking Node.js...
node --version >nul 2>&1
if errorlevel 1 (
    echo   [ERROR] Node.js not found! Please install from https://nodejs.org/
    pause
    exit /b 1
)
echo   [OK] Node.js found

echo.
echo [2/4] Installing server dependencies...
cd /d "%~dp0server"
call npm install
if errorlevel 1 (
    echo   [ERROR] Failed to install server dependencies
    pause
    exit /b 1
)
echo   [OK] Server dependencies installed

echo.
echo [3/4] Installing worker dependencies...
cd /d "%~dp0worker"
call npm install
if errorlevel 1 (
    echo   [ERROR] Failed to install worker dependencies
    pause
    exit /b 1
)
echo   [OK] Worker dependencies installed

echo.
echo [4/4] Installing client dependencies...
cd /d "%~dp0client"
call npm install
if errorlevel 1 (
    echo   [ERROR] Failed to install client dependencies
    pause
    exit /b 1
)
echo   [OK] Client dependencies installed

echo.
echo ================================================
echo   Setup Complete!
echo ================================================
echo.
echo Next steps:
echo   1. Make sure MySQL and Redis are running
echo   2. Update server/.env with your MySQL password
echo   3. Run init-db.bat to setup database
echo   4. Run start.bat to start all services
echo.
pause
