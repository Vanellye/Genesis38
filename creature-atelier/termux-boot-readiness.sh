#!/data/data/com.termux/files/usr/bin/bash
# Genesis38 1.6.5 boot readiness gate; the existing supervisor remains process owner.
set -u
LOG="$HOME/.config/genesis38/boot.log"
mkdir -p "$(dirname "$LOG")"
URL="http://127.0.0.1:11434"
MAX_WAIT="${GENESIS38_READY_TIMEOUT:-180}"
INTERVAL=5
elapsed=0
termux-wake-lock >/dev/null 2>&1 || true
echo "[$(date '+%F %T')] Genesis38 boot readiness gate started" >> "$LOG"
if ! pgrep -f '[l]lama-server.*--port 11434' >/dev/null 2>&1; then
  if [ -x "$HOME/bin/start-genesis-ai.sh" ]; then nohup "$HOME/bin/start-genesis-ai.sh" >> "$LOG" 2>&1 &
  elif [ -x "$HOME/bin/start-genesis38" ]; then nohup "$HOME/bin/start-genesis38" >> "$LOG" 2>&1 &
  else echo "No Genesis38 supervisor found; not guessing a model path." >> "$LOG"; exit 1; fi
else echo "Existing llama-server detected; waiting instead of spawning a duplicate." >> "$LOG"; fi
while [ "$elapsed" -lt "$MAX_WAIT" ]; do
  HEALTH="$(curl -sS --max-time 4 "$URL/health" 2>/dev/null || true)"
  if printf '%s' "$HEALTH" | grep -q '"status"[[:space:]]*:[[:space:]]*"ok"'; then
    MODELS="$(curl -sS --max-time 6 "$URL/v1/models" 2>/dev/null || true)"
    if printf '%s' "$MODELS" | grep -Eq '"(id|name)"[[:space:]]*:[[:space:]]*"[^"]+"'; then
      echo "[$(date '+%F %T')] GENESIS38 READY · health and model registry verified" >> "$LOG"; exit 0
    fi
  fi
  echo "[$(date '+%F %T')] Model loading/not ready (${elapsed}s); waiting" >> "$LOG"
  sleep "$INTERVAL"; elapsed=$((elapsed + INTERVAL))
done
echo "[$(date '+%F %T')] READINESS TIMEOUT after ${MAX_WAIT}s; inspect $HOME/genesis-ai.log" >> "$LOG"
exit 1
