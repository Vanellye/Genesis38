# GENESIS38 VORTEX Foundation

VORTEX is a quiet, local-first ingestion boundary. It performs no network calls, opens no listening port, installs no daemon, and never executes ingested content.

## Data path
1. An operator selects an existing regular file.
2. The original source is read but never modified or deleted.
3. A separate copy is created and SHA-256 checked.
4. The copy is placed in quarantine and made read-only where supported.
5. A JSONL event records timestamp, source and stored digests, status, and previous-event hash.
6. Verification checks the event hash chain and every stored object digest.

## Commands
From the creature-atelier directory:
- python vortex.py init
- python vortex.py ingest /path/to/file
- python vortex.py verify
- python -m unittest -v test_vortex.py

Default data root: ~/.local/share/genesis38/vortex/

## Termux:Boot
After cloning the repository and verifying the tests:
- mkdir -p ~/.termux/boot
- cp termux-boot-vortex.sh ~/.termux/boot/20-genesis38-vortex
- chmod 700 ~/.termux/boot/20-genesis38-vortex

The boot hook initializes and verifies VORTEX only. It does not launch, stop, or restart CANIS, llama-server, or Quantum services.

## Security boundaries
- Quarantine is not approval. No approval command is implemented.
- SHA-256 detects changes relative to recorded digests; it does not prove authorship.
- A hash chain detects partial ledger edits but is not independently tamper-proof if an attacker can rewrite the complete ledger.
- Filesystem permissions are operational safeguards, not immutable storage.
- No normalization is performed yet, avoiding lossy treatment of null, empty, zero, negative, or binary data.
- No encryption-at-rest, remote backup, antivirus, or sandbox is claimed.
