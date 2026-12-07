#!/data/data/com.termux/files/usr/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
# Load optional local service endpoints before the health checks.
if [ -f gateway.env ]; then
  set -a
  . ./gateway.env
  set +a
fi
bash ./termux-1.6.5-preflight.sh
exec bash ./termux-cmake-gateway.sh
