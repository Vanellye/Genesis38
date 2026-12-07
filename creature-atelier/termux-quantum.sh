#!/data/data/com.termux/files/usr/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
# Validate the single existing model owner before starting the gateway.
bash ./termux-1.6.5-preflight.sh
# CMake launcher starts Quantum only when its health endpoint is down.
# It never starts llama-server; Termux:Boot remains its sole owner.
exec bash ./termux-cmake-gateway.sh
