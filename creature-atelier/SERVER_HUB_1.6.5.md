# Genesis38 Creature Atelier 1.6.5 — unified server hub

## Same-origin local gateway

Use local_gateway.py as the single Termux HTTP entry point for the Atelier. It serves the static app and proxies local service traffic through same-origin paths, avoiding browser CORS failures between the app and Termux services.

- Atelier: http://127.0.0.1:8080/
- Local inference: /api/mesh/local/health, /api/mesh/local/v1/models, /api/mesh/local/v1/chat/completions → http://127.0.0.1:11434
- Quantum service: /api/mesh/quantum/health → http://127.0.0.1:8788/health
- Quantinuum Nexus bridge: /api/mesh/nexus/health and /api/mesh/nexus/api/quantum/run → http://127.0.0.1:8765
- CANIS and DIG: optional server-side base URLs through GENESIS38_CANIS_URL and GENESIS38_DIG_URL; never put credentials in app assets.
- Cloud fallback: optional trusted HTTPS OpenAI-compatible proxy configured in the app. Leave blank for local-only operation; provider keys must remain server-side.

The gateway binds only to 127.0.0.1. Its local AI, Quantum and Nexus upstream targets must be HTTP loopback URLs. It has bounded request/response sizes and inference timeouts.

## Start

From the checked-out Genesis38/creature-atelier directory:

    bash termux-quantum.sh

Open http://127.0.0.1:8080/ in Chrome on the same phone. The existing Termux:Boot supervisor remains the only process owner for llama-server on port 11434. Do not start another llama-server from the Atelier gateway.

## Boot recovery

The readiness gate waits up to 180 seconds for health status ok and a non-empty model registry. HTTP 503 while loading is transient. It is observe-only: it never starts, kills, or duplicates llama-server. Keep the existing ~/.termux/boot/start-genesis-ai.sh supervisor as the single process owner. Do not enable another boot entry that independently launches llama-server. Do not execute the GGUF model file.

## Routing and status semantics

- Cloud is attempted first only when a trusted proxy endpoint is configured; local Qwen inference is the fallback.
- Without cloud configuration, the app uses local inference directly.
- Local health and model discovery are checked through the same-origin gateway, not browser cross-origin fetches to port 11434.
- HTTP 503 is displayed as loading, not permanently offline, while the readiness window is active.
- Quantum service, Nexus, CANIS and DIG are monitored independently. An optional provider being offline does not disable local inference or the browser's local simulator.
- Local simulator results are classical simulations. Nexus results are only reported after an actual bridge call returns them.
- Nexus hardware execution requires bridge-side opt-in and explicit per-job approval. Hardware remains disabled by default.

## Verification

1. Keep the existing Termux:Boot model supervisor enabled.
2. Run bash termux-1.6.5-preflight.sh from this directory after the model is ready.
3. Start the Atelier with bash termux-quantum.sh.
4. Open http://127.0.0.1:8080/ and select Refresh all.
5. Confirm local inference becomes online and the model ID is discovered.
6. Confirm Quantum and Nexus statuses reflect their own health endpoints.
7. Send a companion message and verify a local model response.
8. Test the Nexus bridge separately; a healthy bridge does not imply a configured Nexus device or completed job.

## Termux:Boot

The readiness gate is installed as an observer alongside the existing supervisor. It does not launch a second model server. Keep Termux battery use Unrestricted and install Termux:Boot from the same trusted source as Termux.
