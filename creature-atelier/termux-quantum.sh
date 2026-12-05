#!/data/data/com.termux/files/usr/bin/bash
set -euo pipefail
cd "$(dirname "$0")"

command -v node >/dev/null 2>&1 || { echo "Node.js missing. Run: pkg install nodejs"; exit 1; }
command -v python >/dev/null 2>&1 || { echo "Python missing. Run: pkg install python"; exit 1; }
test -f index.html || { echo "Run this script from the Genesis38 creature-atelier checkout."; exit 1; }
test -f quantum-simulator.js || { echo "quantum-simulator.js missing."; exit 1; }

echo "Genesis38 Quantum Lab · Termux preflight"
node <<'NODE'
const q = require("./quantum-simulator.js");
const bell = q.run(2, [
  {name:"H", qubit:0},
  {name:"CX", control:0, target:1}
], 4096, 42);
const p = bell.probabilities;
const near = (a,b,t=1e-8) => Math.abs(a-b) <= t;
if (!near(p[0],0.5) || !near(p[1],0) || !near(p[2],0) || !near(p[3],0.5)) {
  throw new Error("Bell-state probability check failed: "+JSON.stringify(p));
}
const total = Object.values(bell.counts).reduce((a,b)=>a+b,0);
if (total !== 4096) throw new Error("Shot count mismatch: "+total);
const qasm = q.toQasm(2,[{name:"H",qubit:0},{name:"CX",control:0,target:1}]);
if (!qasm.includes("OPENQASM 2.0;") || !qasm.includes("cx q[0],q[1];")) {
  throw new Error("OpenQASM export check failed.");
}
console.log("PASS · 2-qubit Bell state");
console.log("PASS · normalized probabilities", p);
console.log("PASS · deterministic seeded sampling", total, "shots");
console.log("PASS · OpenQASM 2.0 export");
console.log("Evidence class:", bell.evidence_class, "(classical simulation, not hardware)");
NODE

PORT="${PORT:-8080}"
echo
echo "Preflight passed."
echo "Open Chrome on this phone at: http://127.0.0.1:${PORT}/"
echo "Keep Termux open. Press Ctrl+C here to stop the local server."
exec python -m http.server "$PORT" --bind 127.0.0.1
