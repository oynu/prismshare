@echo off
title PrismShare - Mobile Phone Testing Server
cd /d "%~dp0"

:: 1. Locate Node.js executable if not in PATH
where node >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    if exist "C:\Program Files\nodejs\node.exe" (
        set "PATH=C:\Program Files\nodejs;%PATH%"
    ) else if exist "C:\Program Files (x86)\nodejs\node.exe" (
        set "PATH=C:\Program Files (x86)\nodejs;%PATH%"
    ) else if exist "%LOCALAPPDATA%\Programs\node\node.exe" (
        set "PATH=%LOCALAPPDATA%\Programs\node;%PATH%"
    ) else (
        echo.
        echo ============================================================
        echo [ERROR] Node.js was not found on your system!
        echo Please download and install Node.js from https://nodejs.org
        echo ============================================================
        echo.
        pause
        exit /b 1
    )
)

:: 2. Verify dependencies are installed
if not exist "node_modules\" (
    echo.
    echo [INFO] First time launch detected. Installing dependencies...
    echo.
    call npm.cmd install
    if %ERRORLEVEL% NEQ 0 (
        echo.
        echo [ERROR] Failed to install project dependencies.
        pause
        exit /b 1
    )
)

:: 3. Launch the Phone Host Server with QR Code
node scripts/host.mjs

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo Server stopped.
    pause
)
