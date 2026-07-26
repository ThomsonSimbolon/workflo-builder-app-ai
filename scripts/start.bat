@echo off
title Workflow Builder - Start All Services
color 0A

echo ================================================
echo   Workflow Builder - Starting All Services
echo ================================================
echo.

echo Checking prerequisites...
echo.

:: Check if ports are available
netstat -ano | findstr ":5065" >nul
if not errorlevel 1 (
    echo [WARNING] Port 5065 (server) is already in use!
)

netstat -ano | findstr ":5175" >nul
if not errorlevel 1 (
    echo [WARNING] Port 5175 (client) is already in use!
)

echo.
echo Starting services in separate windows...
echo.

:: Start Server
start "Workflow-Server" cmd /k "cd /d "%~dp0server" && title Workflow-Server && npm run dev"

:: Wait a moment for server to start
timeout /t 2 /nobreak >nul

:: Start Worker
start "Workflow-Worker" cmd /k "cd /d "%~dp0worker" && title Workflow-Worker && npm run dev"

:: Wait a moment
timeout /t 2 /nobreak >nul

:: Start Client
start "Workflow-Client" cmd /k "cd /d "%~dp0client" && title Workflow-Client && npm run dev"

echo.
echo ================================================
echo   All Services Started!
echo ================================================
echo.
echo Services running:
echo   - Server API:  http://localhost:5065
echo   - Client UI:  http://localhost:5175
echo.
echo Close the windows to stop each service.
echo.
pause
