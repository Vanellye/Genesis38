#!/data/data/com.termux/files/usr/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
command -v python >/dev/null 2>&1 || { echo "Install Python: pkg install python"; exit 1; }
command -v curl >/dev/null 2>&1 || { echo "Install curl: pkg install curl"; exit 1; }

CONFIG="$HOME/.config/genesis38/providers.env"
mkdir -p "$(dirname "$CONFIG")"
touch "$CONFIG"
chmod 600 "$CONFIG"
set -a
. "$CONFIG"
set +a
if [ -z "$(printenv GENESIS38_DIG_TOKEN || true)" ]; then
  if command -v openssl >/dev/null 2>&1; then
    GENESIS38_DIG_TOKEN="$(openssl rand -hex 32)"
  else
    GENESIS38_DIG_TOKEN="$(head -c 32 /dev/urandom | od -An -tx1 | tr -d ' \n')"
  fi
  printf '\nGENESIS38_DIG_TOKEN=%s\n' "$GENESIS38_DIG_TOKEN" >> "$CONFIG"
fi
if ! grep -q '^GENESIS38_DIG_URL=' "$CONFIG"; then
  printf 'GENESIS38_DIG_URL=http://127.0.0.1:8767\n' >> "$CONFIG"
fi
chmod 600 "$CONFIG"
set -a
. "$CONFIG"
set +a
if curl -fsS --max-time 2 http://127.0.0.1:8767/health >/dev/null 2>&1; then
  echo "DIG.tool already healthy on 127.0.0.1:8767; no duplicate started."
  exit 0
fi
echo "Starting authenticated DIG.tool diagnostics API on 127.0.0.1:8767."
exec python -B dig_service.py
