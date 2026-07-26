@echo off
title Workflow Builder - Stop All Services
color 0C

echo ================================================
echo   Workflow Builder - Stopping All Services
echo ================================================
echo.

echo Stopping all Node.js processes related to workflow...
echo.

:: Kill processes by port
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":5065" ^| findstr "LISTENING"') do (
    echo Stopping server (PID: %%a)...
    taskkill /PID %%a /F >nul 2>&1
)

for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":5175" ^| findstr "LISTENING"') do (
    echo Stopping client (PID: %%a)...
    taskkill /PID %%a /F >nul 2>&1
)

:: Also kill by window title as backup
taskkill /FI "WINDOWTITLE eq Workflow-Server*" /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq Workflow-Worker*" /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq Workflow-Client*" /F >nul 2>&1

echo.
echo ================================================
echo   All Services Stopped!
echo ================================================
echo.
pause
