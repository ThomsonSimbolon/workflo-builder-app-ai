@echo off
title Workflow Builder - Initialize Database
color 0E

echo ================================================
echo   Workflow Builder - Database Migration
echo ================================================
echo.

cd /d "%~dp0server"

echo Running database migrations...
echo.

call npm run migrate

echo.
if errorlevel 1 (
    echo ================================================
    echo   [ERROR] Migration failed!
    echo ================================================
    echo.
    echo Make sure:
    echo   1. MySQL is running
    echo   2. Database 'workflow_builder' exists
    echo   3. server/.env has correct DB credentials
    echo.
    pause
    exit /b 1
)

echo ================================================
echo   Database Migration Complete!
echo ================================================
echo.
pause
