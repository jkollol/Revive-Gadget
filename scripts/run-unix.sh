#!/usr/bin/env bash
set -euo pipefail
echo "=== GadgetHub bootstrap (Unix) ==="

if ! command -v node >/dev/null 2>&1; then
  echo "[ERROR] Node.js is not installed. Install from https://nodejs.org"
  exit 1
fi

if ! command -v docker >/dev/null 2>&1; then
  echo "[WARN]  Docker not found - assuming Postgres is reachable via server/.env DATABASE_URL"
else
  echo "[INFO]  Starting Postgres via docker compose..."
  docker compose up -d db
fi

echo "[INFO]  Installing dependencies..."
npm run install:all

echo "[INFO]  Running database migration + seed..."
npm run db:setup

echo "[INFO]  Starting dev servers (Ctrl+C to stop)..."
npm run dev
