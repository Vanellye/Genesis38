#!/usr/bin/env bash
set -euo pipefail
ROOT="${VORTEX_ROOT:-${HOME}/GENESIS/VORTEX}"
LEDGER="$ROOT/ledger/events.v2.jsonl"
[[ -s "$LEDGER" ]] || { echo "VORTEX: no v2 ledger to verify"; exit 0; }
command -v jq >/dev/null 2>&1 || { echo "VORTEX ERROR: jq is required for ledger verification" >&2; exit 2; }
EXPECTED_PREV="GENESIS"
COUNT=0
while IFS= read -r LINE || [[ -n "$LINE" ]]; do
  COUNT=$((COUNT + 1))
  printf '%s\n' "$LINE" | jq -e 'type == "object" and .decision == "QUARANTINED" and .execution == "PROHIBITED"' >/dev/null || { echo "VORTEX ERROR: invalid ledger record at line $COUNT" >&2; exit 1; }
  TS="$(printf '%s\n' "$LINE" | jq -r '.timestamp')"
  NAME="$(printf '%s\n' "$LINE" | jq -r '.filename')"
  BYTES="$(printf '%s\n' "$LINE" | jq -r '.bytes')"
  HASH="$(printf '%s\n' "$LINE" | jq -r '.sha256')"
  PREV="$(printf '%s\n' "$LINE" | jq -r '.previous_chain_hash')"
  CHAIN="$(printf '%s\n' "$LINE" | jq -r '.chain_hash')"
  [[ "$NAME" =~ ^[A-Za-z0-9._-]{1,120}$ && "$HASH" =~ ^[0-9a-f]{64}$ && "$CHAIN" =~ ^[0-9a-f]{64}$ && "$BYTES" =~ ^[0-9]+$ ]] || { echo "VORTEX ERROR: malformed fields at line $COUNT" >&2; exit 1; }
  [[ "$PREV" == "$EXPECTED_PREV" ]] || { echo "VORTEX ERROR: broken chain link at line $COUNT" >&2; exit 1; }
  CALCULATED="$(printf '%s\n%s\n%s\n%s\n%s\n' "$PREV" "$TS" "$NAME" "$BYTES" "$HASH" | sha256sum | awk '{print $1}')"
  [[ "$CALCULATED" == "$CHAIN" ]] || { echo "VORTEX ERROR: chain hash mismatch at line $COUNT" >&2; exit 1; }
  FILE="$ROOT/quarantine/${TS}_${NAME}"
  [[ -f "$FILE" && ! -L "$FILE" ]] || { echo "VORTEX ERROR: quarantined evidence missing at line $COUNT" >&2; exit 1; }
  ACTUAL_HASH="$(sha256sum -- "$FILE" | awk '{print $1}')"
  ACTUAL_BYTES="$(wc -c < "$FILE" | tr -d '[:space:]')"
  [[ "$ACTUAL_HASH" == "$HASH" && "$ACTUAL_BYTES" == "$BYTES" ]] || { echo "VORTEX ERROR: evidence integrity mismatch at line $COUNT" >&2; exit 1; }
  EXPECTED_PREV="$CHAIN"
done < "$LEDGER"
printf 'VORTEX: ledger verified. Records: %s\nFinal chain hash: %s\n' "$COUNT" "$EXPECTED_PREV"
