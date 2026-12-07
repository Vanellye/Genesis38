#!/data/data/com.termux/files/usr/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
BASE="$(printenv GENESIS38_BASE_URL || printf 'http://127.0.0.1:11434')"
echo "Genesis38 1.6.6 gateway preflight"
for f in index.html app.js server-hub.js server-hub.css local_gateway.py quantum_service.py test_quantum_service.py test_gateway_config.py service-worker.js genesis-registry.json quantum-simulator.js quantum-lab.js quantum-orchestrator.js gateway_launcher.cpp CMakeLists.txt; do
  test -s "$f" || { echo "FAIL missing $f"; exit 1; }
done
echo "PASS app, gateway, CMake launcher and Quantum assets"
node --check app.js
node --check server-hub.js
node --check quantum-simulator.js
node --check quantum-lab.js
node --check quantum-orchestrator.js
python -c "import ast; [ast.parse(open(p, encoding='utf-8').read(), filename=p) for p in ('local_gateway.py','quantum_service.py','test_quantum_service.py','test_gateway_config.py')]"
python -B -m unittest -v test_quantum_service.py test_gateway_config.py
echo "PASS JavaScript and Python syntax/tests"
node <<'NODE'
const q=require('./quantum-simulator.js');
const r=q.run(2,[{name:'H',qubit:0},{name:'CX',control:0,target:1}],4096,42);
const p=r.probabilities,near=(a,b)=>Math.abs(a-b)<1e-8;
if(!near(p[0],.5)||!near(p[1],0)||!near(p[2],0)||!near(p[3],.5))throw Error('Bell-state regression');
if(Object.values(r.counts).reduce((a,b)=>a+b,0)!==4096)throw Error('Shot-count regression');
console.log('PASS browser local quantum simulator regression');
NODE
HEALTH="$(curl -fsS --max-time 8 "$BASE/health")"
printf '%s' "$HEALTH" | grep -q '"status"[[:space:]]*:[[:space:]]*"ok"' || { echo "FAIL local health: $HEALTH"; exit 1; }
MODELS="$(curl -fsS --max-time 8 "$BASE/v1/models")"
MODEL_ID="$(printf '%s' "$MODELS" | python -c 'import json,sys; d=json.load(sys.stdin); a=d.get("data") or d.get("models") or []; print((a[0].get("id") or a[0].get("name") or a[0].get("model") or "") if a else "")')"
test -n "$MODEL_ID" || { echo "FAIL no model ID in /v1/models"; exit 1; }
echo "PASS local inference ready · model: $MODEL_ID"
COUNT="$(pgrep -fc '[l]lama-server.*--port 11434' || true)"
echo "llama-server process count: $COUNT"
test "$COUNT" -eq 1 || { echo "FAIL expected exactly one llama-server process"; exit 1; }
CHAT="$(curl -fsS --max-time 120 "$BASE/v1/chat/completions" -H 'Content-Type: application/json' -d "{\"model\":\"$MODEL_ID\",\"messages\":[{\"role\":\"user\",\"content\":\"Reply exactly GENESIS38 LOCAL INFERENCE READY\"}],\"temperature\":0,\"max_tokens\":32}")"
printf '%s' "$CHAT" | grep -q 'GENESIS38 LOCAL INFERENCE READY' || { echo "FAIL inference response: $CHAT"; exit 1; }
echo "PASS local chat completion"
if curl -fsS --max-time 4 http://127.0.0.1:8788/health >/dev/null 2>&1; then echo "PASS Quantum service health"; else echo "INFO Quantum service not started yet; CMake launcher starts it"; fi
if curl -fsS --max-time 4 http://127.0.0.1:8765/health >/dev/null 2>&1; then echo "PASS Nexus bridge health"; else echo "INFO Nexus bridge unavailable (optional)"; fi
CANIS_URL="$(printenv GENESIS38_CANIS_URL || true)"
DIG_URL="$(printenv GENESIS38_DIG_URL || true)"
if [ -n "$CANIS_URL" ] && curl -fsS --max-time 4 "$(printf '%s' "$CANIS_URL" | sed 's:/*$::')/health" >/dev/null 2>&1; then echo "PASS CANIS service health"; else echo "INFO CANIS endpoint not configured/healthy (optional)"; fi
if [ -n "$DIG_URL" ] && curl -fsS --max-time 4 "$(printf '%s' "$DIG_URL" | sed 's:/*$::')/health" >/dev/null 2>&1; then echo "PASS DIG service health"; else echo "INFO DIG endpoint not configured/healthy (optional)"; fi
echo "GENESIS38 1.6.6 PREFLIGHT COMPLETE"
