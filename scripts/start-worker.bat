@echo off
title Workflow-Worker
color 0D

cd /d "%~dp0..\worker"

echo ================================================
echo   Workflow Builder - Worker
echo ================================================
echo.
echo Starting worker (job queue processor)
echo Press Ctrl+C to stop
echo.
npm run dev
