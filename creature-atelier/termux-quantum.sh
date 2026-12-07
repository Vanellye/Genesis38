#!/data/data/com.termux/files/usr/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
command -v python >/dev/null 2>&1 || { echo "Python missing. Run: pkg install python"; exit 1; }
command -v node >/dev/null 2>&1 || { echo "Node.js missing. Run: pkg install nodejs"; exit 1; }
command -v curl >/dev/null 2>&1 || { echo "curl missing. Run: pkg install curl"; exit 1; }
for f in local_gateway.py quantum_service.py index.html quantum-simulator.js; do
  test -s "$f" || { echo "FAIL missing $f; update the Genesis38 1.6.5 checkout."; exit 1; }
done
python -c "import ast; [ast.parse(open(p, encoding='utf-8').read(), filename=p) for p in ('local_gateway.py','quantum_service.py')]"
node <<'NODE'
const q=require("./quantum-simulator.js");
const r=q.run(2,[{name:"H",qubit:0},{name:"CX",control:0,target:1}],4096,42);
const p=r.probabilities,near=(a,b)=>Math.abs(a-b)<1e-8;
if(!near(p[0],.5)||!near(p[1],0)||!near(p[2],0)||!near(p[3],.5))throw Error("Bell-state regression");
if(Object.values(r.counts).reduce((a,b)=>a+b,0)!==4096)throw Error("Shot-count regression");
console.log("PASS browser quantum simulator regression");
NODE
mkdir -p "$HOME/.config/genesis38"
QLOG="$HOME/.config/genesis38/quantum-service.log"
if ! curl -fsS --max-time 2 http://127.0.0.1:8788/health >/dev/null 2>&1; then
  echo "Starting local Quantum service on 127.0.0.1:8788"
  nohup python quantum_service.py >> "$QLOG" 2>&1 </dev/null &
  ready=0
  for attempt in 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15; do
    if curl -fsS --max-time 2 http://127.0.0.1:8788/health >/dev/null 2>&1; then ready=1; break; fi
    sleep 1
  done
  if [ "$ready" -ne 1 ]; then echo "WARNING: Quantum service did not become ready; see $QLOG"; fi
else
  echo "Quantum service already running; no duplicate started."
fi
echo
echo "Genesis38 1.6.5 unified local gateway"
echo "Local AI remains owned by the existing Termux:Boot supervisor."
echo "Quantum service: 127.0.0.1:8788 · Nexus bridge: optional 127.0.0.1:8765"
echo "Open http://127.0.0.1:8080/ in Chrome on this phone."
echo "Press Ctrl+C here to stop only the Atelier gateway."
exec python local_gateway.py
