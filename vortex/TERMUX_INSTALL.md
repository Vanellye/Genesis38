# Termux installation — Vortex intake v0.1

These steps install the new intake helper beside the existing Vortex quarantine and ledger. They do not require root and do not touch the CANIS service on port 8876.

## 1. Download the two scripts from the feature branch

Run in Termux:

```bash
pkg install -y curl coreutils jq
mkdir -p "$HOME/GENESIS/VORTEX"
cd "$HOME/GENESIS/VORTEX"
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
if [ -f ingest.sh ]; then cp -p ingest.sh "ingest.sh.backup-$STAMP"; fi
curl -fL "https://raw.githubusercontent.com/Vanellye/Genesis38/feature/vortex-ethics-foundation-20261212/vortex/ingest.sh" -o ingest.sh.new
curl -fL "https://raw.githubusercontent.com/Vanellye/Genesis38/feature/vortex-ethics-foundation-20261212/vortex/verify-ledger.sh" -o verify-ledger.sh.new
bash -n ingest.sh.new verify-ledger.sh.new
mv ingest.sh.new ingest.sh
mv verify-ledger.sh.new verify-ledger.sh
chmod 700 ingest.sh verify-ledger.sh
```

The existing legacy ledger at ledger/events.log is preserved. The new helper writes a separate ledger at ledger/events.v2.jsonl.

## 2. Run a controlled test

```bash
printf 'Vortex v2 verification test\n' > "$HOME/vortex-v2-test.txt"
bash "$HOME/GENESIS/VORTEX/ingest.sh" "$HOME/vortex-v2-test.txt"
bash "$HOME/GENESIS/VORTEX/verify-ledger.sh"
```

Expected: import contained, execution prohibited, and ledger verified. The verifier also checks that each quarantined file still matches its recorded SHA-256 and byte count.

## 3. Safety notes

- Do not use sudo; ordinary Termux permissions are sufficient.
- Keep the working tree under Termux private home, not shared Android storage.
- Do not execute imported content.
- The 20 MiB default limit can be lowered with VORTEX_MAX_BYTES.
- A stale lock stops ingestion intentionally. Inspect whether a process is active before manually removing ledger/.ingest.lock.
- The hash chain detects edits only when the verifier is run and the ledger head is independently anchored. It is not a digital signature or remote immutable storage.
- This installation does not connect to a remote network service or expose port 8876.
