#!/data/data/com.termux/files/usr/bin/bash
# Initializes and verifies VORTEX only; never owns or restarts other services.
set -u
ROOT="$HOME/.local/share/genesis38/vortex"
LOG="$HOME/.config/genesis38/vortex-boot.log"
mkdir -p "$(dirname "$LOG")"
cd "$(dirname "$0")" 2>/dev/null || exit 0
{
  echo "[$(date '+%F %T')] VORTEX boot initialization"
  if ! command -v python >/dev/null 2>&1; then
    echo "Python unavailable; VORTEX remains dormant."
    exit 0
  fi
  python vortex.py --root "$ROOT" init
  python vortex.py --root "$ROOT" verify
  echo "[$(date '+%F %T')] VORTEX verification exit=$?"
} >> "$LOG" 2>&1
