#!/data/data/com.termux/files/usr/bin/bash
# Start only the optional Genesis38 local Quantum simulator service.
set -eu
mkdir -p "$HOME/.config/genesis38"
LOG="$HOME/.config/genesis38/quantum-service.log"
ATELIER="$(printenv GENESIS38_ATELIER_DIR || true)"
if [ -z "$ATELIER" ] || [ ! -s "$ATELIER/quantum_service.py" ]; then
  SCRIPT="$(find "$HOME" -maxdepth 7 -type f -name quantum_service.py -print -quit 2>/dev/null || true)"
  [ -n "$SCRIPT" ] || exit 0
  ATELIER="$(dirname "$SCRIPT")"
fi
cd "$ATELIER"
if curl -fsS --max-time 2 http://127.0.0.1:8788/health >/dev/null 2>&1; then
  exit 0
fi
nohup python quantum_service.py >> "$LOG" 2>&1 </dev/null &
