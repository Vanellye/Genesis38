# Genesis38 Creature Atelier 1.6.6 — CMake gateway and service mesh

## Service ownership

- llama-server on 127.0.0.1:11434 remains exclusively owned by the existing Termux:Boot supervisor.
- The CMake launcher never starts, restarts, kills, or duplicates llama-server. It only checks the model service through health/model endpoints.
- The Quantum service on 127.0.0.1:8788 is started only when its /health endpoint is unavailable.
- The Atelier gateway binds to 127.0.0.1:8080 and exposes /health for duplicate-launch detection.
- Quantinuum Nexus is optional on 127.0.0.1:8765.

## CMake launcher

Install the Termux build tools once:

    pkg install cmake clang python nodejs curl golang

Start from the creature-atelier directory:

    bash termux-1.6.5-preflight.sh
    bash termux-cmake-gateway.sh

The launcher compiles gateway_launcher.cpp into .cmake-build/genesis38-gateway-launcher. It reuses healthy Quantum and Atelier services rather than starting duplicates. Ctrl+C stops the gateway and any Quantum child started by that launcher. It never manages the AI process.

The legacy entry point termux-quantum.sh now runs the preflight and delegates to the CMake launcher.

## Same-origin routes

- Atelier: http://127.0.0.1:8080/
- Gateway health: http://127.0.0.1:8080/health
- Local inference: /api/mesh/local/health, /api/mesh/local/v1/models, /api/mesh/local/v1/chat/completions → http://127.0.0.1:11434
- Local Quantum: /api/mesh/quantum/health and /api/mesh/quantum/v1/quantum/run → http://127.0.0.1:8788
- Nexus: /api/mesh/nexus/health and /api/mesh/nexus/api/quantum/run → http://127.0.0.1:8765
- CANIS: /api/mesh/canis/* → configured local CANIS service
- DIG.tool: /api/mesh/dig/health, /api/mesh/dig/v1/tools, and /api/mesh/dig/v1/run → authenticated allowlisted diagnostics service at http://127.0.0.1:8767

## CANIS and DIG configuration

The gateway routes CANIS and DIG separately. Their base URLs must be HTTP loopback addresses; remote services must first be exposed through a local authenticated reverse proxy. CANIS defaults to the native local service on port 8766. Copy the template and protect it:

    cp gateway.env.example gateway.env
    chmod 600 gateway.env
    nano gateway.env

The CMake launcher starts the native CANIS service from ~/olpirt-stride-next/gateway-go when that checkout is present, and starts the local DIG.tool diagnostics API from dig_service.py. CANIS listens on 127.0.0.1:8766; DIG listens on 127.0.0.1:8767. Their random bearer tokens are stored in ~/.config/genesis38/providers.env with mode 600 and injected by the gateway process only for the matching service. Tokens are never included in the browser bundle or logs. Do not paste tokens into chat or commit gateway.env.

The CMake target builds the Atelier gateway supervisor. When the companion checkout exists at ~/olpirt-stride-next/gateway-go, the launcher starts its native CANIS service on 127.0.0.1:8766 if it is not already healthy. That service creates a private random bearer token in ~/.config/genesis38/providers.env (mode 600), and the Atelier proxy reads the matching client token from the same file. The native CANIS service is separate from the user's existing private CANIS Sett Gateway MCP endpoint; it does not replace or modify that MCP connection.\n\nDIG remains an optional routed endpoint. The currently available gateway-go/dig.sh is a verification runner, not a long-running DIG HTTP/MCP daemon, and no exact DIG server protocol or endpoint is configured. Leave GENESIS38_DIG_URL blank until a real DIG service is installed; the UI will correctly report it as not configured rather than pretending it is online.

## Optional Quantum boot persistence

    mkdir -p ~/.termux/boot
    cp termux-boot-quantum.sh ~/.termux/boot/30-genesis38-quantum.sh
    chmod 700 ~/.termux/boot/30-genesis38-quantum.sh

This boot script starts only the Quantum service. Keep the existing AI supervisor as the sole llama-server owner.

## Security and status

- All upstream service URLs are validated as HTTP loopback URLs.
- Browser requests cannot select arbitrary upstream hosts.
- CANIS/DIG bearer credentials are injected server-side from the Termux environment.
- Cloud credentials remain outside this gateway; cloud use requires a separately trusted HTTPS proxy.
- Quantum is a classical statevector simulator, not quantum hardware.
- Nexus hardware execution requires bridge-side opt-in and explicit per-job approval.

## Verification

1. Keep the existing Termux:Boot AI supervisor enabled.
2. Run termux-1.6.5-preflight.sh after the model reports ready.
3. Run termux-cmake-gateway.sh.
4. Confirm /health returns status ok and the app loads on port 8080.
5. Confirm one llama-server process remains on port 11434.
6. Confirm Quantum /health is online on port 8788.
7. Verify CANIS and DIG.tool /health endpoints; use authenticated /v1/tools and /v1/run for the allowlisted DIG diagnostics.
8. Test local companion chat and the Quantum simulation independently.
