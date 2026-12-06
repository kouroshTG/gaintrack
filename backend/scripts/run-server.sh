#!/usr/bin/env bash
# Start the API detached on all interfaces so a phone on the LAN can reach it.
set -euo pipefail
cd "$(dirname "$0")/.."

if ss -ltn 2>/dev/null | grep -q ':8001 '; then
  echo "already running on :8001"
  exit 0
fi

setsid nohup .venv/bin/uvicorn app.main:app --host 0.0.0.0 --port 8001 \
  > /tmp/gaintrack-backend.log 2>&1 < /dev/null &
echo "started pid $!"
