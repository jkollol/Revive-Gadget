@echo off
setlocal
echo === GadgetHub bootstrap (Windows) ===

where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js is not installed or not on PATH.
  echo         Install from https://nodejs.org then re-run this script.
  exit /b 1
)

where docker >nul 2>nul
if errorlevel 1 (
  echo [WARN]  Docker not found - assuming you have Postgres running elsewhere.
  echo         Make sure server\.env DATABASE_URL points at it.
) else (
  echo [INFO]  Starting Postgres via docker compose...
  docker compose up -d db
)

echo [INFO]  Installing dependencies...
call npm run install:all || goto :err

echo [INFO]  Running database migration + seed...
call npm run db:setup || goto :err

echo [INFO]  Starting dev servers (Ctrl+C to stop)...
call npm run dev
goto :eof

:err
echo [ERROR] Bootstrap failed. See output above.
exit /b 1
