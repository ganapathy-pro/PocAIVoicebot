#!/usr/bin/env bash
cd "$(dirname "$0")"

if [ ! -d ".venv" ] || ! .venv/bin/python -c "import uvicorn" 2>/dev/null; then
  echo "Creating virtual environment…"
  rm -rf .venv
  python3 -m venv .venv
  .venv/bin/pip install -r requirements.txt
fi

echo "Starting APEX FS-AI V10 Core API on http://0.0.0.0:8100"
.venv/bin/python -m uvicorn main:app --host 0.0.0.0 --port 8100 --reload
