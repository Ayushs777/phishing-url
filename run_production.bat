@echo off
setlocal enabledelayedexpansion

title Web Application Vulnerability Scanner (Production Preview)

echo.
echo =======================================================
echo   Web Application Vulnerability Scanner
echo   Production Preview (build + preview)
echo =======================================================
echo.

REM Move to the folder containing this file
cd /d "%~dp0"

REM Check Node
where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js is not installed or not in PATH.
  echo Install Node.js LTS from: https://nodejs.org
  echo Then close and re-open this window, and run this file again.
  echo.
  pause
  exit /b 1
)

REM Check npm
where npm >nul 2>nul
if errorlevel 1 (
  echo [ERROR] npm was not found. Reinstall Node.js LTS from: https://nodejs.org
  echo.
  pause
  exit /b 1
)

echo [OK] Node:
node -v
echo [OK] npm:
npm -v
echo.

REM Install deps if needed
if not exist "node_modules\" (
  echo [INFO] Installing dependencies (first run)...
  npm install
  if errorlevel 1 (
    echo.
    echo [ERROR] npm install failed. Fix the error above and re-run this file.
    echo.
    pause
    exit /b 1
  )
)

echo [INFO] Building app (production)...
npm run build
if errorlevel 1 (
  echo.
  echo [ERROR] Build failed. Fix the error above and re-run this file.
  echo.
  pause
  exit /b 1
)

echo.
echo [INFO] Starting production preview server...
echo Open the URL that gets printed (usually http://localhost:4173).
echo Press CTRL+C to stop the server.
echo.

npm run preview -- --host 127.0.0.1

echo.
echo [INFO] Preview server stopped.
pause
exit /b 0

