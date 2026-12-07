# Genesis38 Creature Atelier 1.6.5 — unified server hub

## Endpoints
- Local inference: `http://127.0.0.1:11434` (`/health`, `/v1/models`, `/v1/chat/completions`).
- Quantum service health: `http://127.0.0.1:8788/health` (separate from the browser's local classical simulator).
- Quantinuum Nexus bridge: `http://127.0.0.1:8765/health` and `/api/quantum/run`.
- Cloud fallback: unset by default. Only configure a trusted server-side OpenAI-compatible proxy; never embed provider keys in app assets, local storage, or chat.

## Boot recovery
The new readiness gate waits up to 180 seconds for health status `ok` and a non-empty model registry. HTTP 503 while loading is a transient state. It is an observe-only readiness gate: it never starts, kills, or duplicates llama-server. Keep the existing `~/.termux/boot/start-genesis-ai.sh` supervisor as the single process owner. Do not enable another boot entry that independently launches llama-server. Do not execute the GGUF model file.

Install the gate in Termux:
```bash
mkdir -p ~/bin ~/.termux/boot ~/.config/genesis38
# Copy termux-boot-readiness.sh to ~/bin/genesis38-boot-readiness
chmod 700 ~/bin/genesis38-boot-readiness
cat > ~/.termux/boot/20-genesis38-readiness.sh <<'EOF'
#!/data/data/com.termux/files/usr/bin/bash
sleep 10
nohup "$HOME/bin/genesis38-boot-readiness" >> "$HOME/.config/genesis38/boot.log" 2>&1 &
EOF
chmod 700 ~/.termux/boot/20-genesis38-readiness.sh
```
Keep the existing boot supervisor enabled. Do not enable any older duplicate boot entry (such as a second llama-server launcher). Set Termux battery use to Unrestricted and use Termux:Boot from the same trusted source as Termux.

## Routing
When a trusted cloud proxy URL is configured, cloud AI is attempted first and the on-device Qwen model is the fallback. With the cloud URL blank, the app uses local inference directly. Quantum service, Nexus bridge, CANIS Sett Gateway and DIG MCP gateway health are shown independently; an optional service being offline does not disable local inference or the local simulator. Nexus hardware execution retains server-side opt-in and per-job user approval.

## Verification
1. Reboot and wait for `GENESIS38 READY` in `~/.config/genesis38/boot.log`.
2. Confirm exactly one llama-server process.
3. Confirm `curl -fsS http://127.0.0.1:11434/health` returns status `ok`.
4. Confirm `curl -fsS http://127.0.0.1:11434/v1/models` returns the Qwen model ID.
5. Send an app message and verify local inference.
6. Test Quantum service and Nexus bridge independently.
7. Test cloud fallback only after configuring a trusted proxy.
