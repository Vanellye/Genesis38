#!/data/data/com.termux/files/usr/bin/bash
set -euo pipefail
cd "$(dirname "$0")"

for bin in cmake clang++ python curl; do
  command -v "$bin" >/dev/null 2>&1 || {
    echo "Missing $bin. Install with: pkg install cmake clang python curl"
    exit 1
  }
done

# Shared private configuration is created by the CANIS gateway launcher.
PROVIDERS="$HOME/.config/genesis38/providers.env"
if [ -f "$PROVIDERS" ]; then
  set -a
  . "$PROVIDERS"
  set +a
fi

# Start the native CANIS service only when its source checkout is present and
# the local health endpoint is not already responding.
CANIS_START="$HOME/olpirt-stride-next/gateway-go/termux-start.sh"
if [ -f "$CANIS_START" ] && ! curl -fsS --max-time 2 http://127.0.0.1:8766/health >/dev/null 2>&1; then
  mkdir -p "$HOME/.config/genesis38"
  nohup bash "$CANIS_START" >> "$HOME/.config/genesis38/canis-gateway.log" 2>&1 </dev/null &
  ready=0
  for attempt in 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20; do
    if curl -fsS --max-time 2 http://127.0.0.1:8766/health >/dev/null 2>&1; then ready=1; break; fi
    sleep 1
  done
  if [ "$ready" -ne 1 ]; then
    echo "WARNING: CANIS gateway did not become healthy; see ~/.config/genesis38/canis-gateway.log"
  fi
fi

# CANIS launcher may have created the shared env file during this start.
if [ -f "$PROVIDERS" ]; then
  set -a
  . "$PROVIDERS"
  set +a
fi
# Optional local service URLs and credentials can override shared defaults.
if [ -f gateway.env ]; then
  set -a
  . ./gateway.env
  set +a
fi

cmake -S . -B .cmake-build -DCMAKE_BUILD_TYPE=Release
cmake --build .cmake-build --parallel 2
exec ./.cmake-build/genesis38-gateway-launcher "$PWD"
