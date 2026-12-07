#!/data/data/com.termux/files/usr/bin/bash
set -euo pipefail
cd "$(dirname "$0")"

for bin in cmake clang++ python curl; do
  command -v "$bin" >/dev/null 2>&1 || {
    echo "Missing $bin. Install with: pkg install cmake clang python curl"
    exit 1
  }
done

# Optional local service URLs and provider tokens are read from a private file.
# Never put secrets in app.js, HTML, the PWA manifest, or Git.
if [ -f gateway.env ]; then
  set -a
  . ./gateway.env
  set +a
fi

cmake -S . -B .cmake-build -DCMAKE_BUILD_TYPE=Release
cmake --build .cmake-build --parallel 2
exec ./.cmake-build/genesis38-gateway-launcher "$PWD"
