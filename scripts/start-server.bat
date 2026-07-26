@echo off
title Workflow-Server
color 0B

cd /d "%~dp0..\server"

echo ================================================
echo   Workflow Builder - Server
echo ================================================
echo.
echo Starting server on http://localhost:5065
echo Press Ctrl+C to stop
echo.
npm run dev
