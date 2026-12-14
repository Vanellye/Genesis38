#!/data/data/com.termux/files/usr/bin/bash
# Quiet boot hook: initialize and verify VORTEX; never owns other services.
set -u
ROOT="$HOME/.local/share/genesis38/vortex"
PROJECT="${GENESIS38_ATELIER_DIR:-$HOME/Genesis38/creature-atelier}"
LOG="$HOME/.config/genesis38/vortex-boot.log"
mkdir -p "$(dirname "$LOG")"
{
  echo "[$(date '+%F %T')] VORTEX boot initialization"
  if [ ! -s "$PROJECT/vortex.py" ]; then
    echo "VORTEX source not found at $PROJECT/vortex.py; no service started."
    exit 0
  fi
  if ! command -v python >/dev/null 2>&1; then
    echo "Python unavailable; VORTEX remains dormant."
    exit 0
  fi
  python "$PROJECT/vortex.py" --root "$ROOT" init
  python "$PROJECT/vortex.py" --root "$ROOT" verify
  result=$?
  echo "[$(date '+%F %T')] VORTEX verification exit=$result"
} >> "$LOG" 2>&1
