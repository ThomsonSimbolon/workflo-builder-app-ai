@echo off
title Workflow-Client
color 0E

cd /d "%~dp0..\client"

echo ================================================
echo   Workflow Builder - Client
echo ================================================
echo.
echo Starting client on http://localhost:5175
echo Press Ctrl+C to stop
echo.
npm run dev
