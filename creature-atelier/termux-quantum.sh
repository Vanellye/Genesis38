#!/data/data/com.termux/files/usr/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
command -v python >/dev/null 2>&1 || { echo "Python missing. Run: pkg install python"; exit 1; }
test -s local_gateway.py || { echo "local_gateway.py missing. Update the Genesis38 1.6.5 checkout."; exit 1; }
test -s index.html || { echo "Run this script from the Genesis38/creature-atelier directory."; exit 1; }
python -m py_compile local_gateway.py
node <<'NODE'
const q=require("./quantum-simulator.js");
const r=q.run(2,[{name:"H",qubit:0},{name:"CX",control:0,target:1}],4096,42);
const p=r.probabilities,near=(a,b)=>Math.abs(a-b)<1e-8;
if(!near(p[0],.5)||!near(p[1],0)||!near(p[2],0)||!near(p[3],.5))throw Error("Bell-state regression");
if(Object.values(r.counts).reduce((a,b)=>a+b,0)!==4096)throw Error("Shot-count regression");
console.log("PASS local classical quantum simulator · Bell state · 4096 shots");
NODE
echo
echo "Genesis38 1.6.5 unified local gateway"
echo "Local AI must be started by the existing Termux:Boot supervisor."
echo "Quantum service :8788 and Nexus bridge :8765 are independent optional services."
echo "Open http://127.0.0.1:8080/ in Chrome on this phone (gateway default port 8080)."
echo "Press Ctrl+C here to stop only the Atelier gateway."
exec python local_gateway.py
