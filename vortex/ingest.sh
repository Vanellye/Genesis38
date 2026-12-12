#!/usr/bin/env bash
set -euo pipefail

ROOT="${VORTEX_ROOT:-${HOME}/GENESIS/VORTEX}"
MAX_BYTES="${VORTEX_MAX_BYTES:-20971520}"
SOURCE="${1:-}"

fail() { printf 'VORTEX ERROR: %s\n' "$1" >&2; exit 1; }
[[ -n "$SOURCE" ]] || fail "usage: ingest.sh /path/to/authorized-file"
[[ ! -L "$SOURCE" ]] || fail "symbolic-link sources are not accepted"
[[ -f "$SOURCE" && -r "$SOURCE" ]] || fail "source must be a readable regular file"

NAME="$(basename -- "$SOURCE")"
[[ "$NAME" =~ ^[A-Za-z0-9._-]{1,120}$ ]] || fail "filename must use only letters, digits, dot, underscore, or hyphen"
mkdir -p -- "$ROOT/quarantine" "$ROOT/ledger"
LOCK="$ROOT/ledger/.ingest.lock"
mkdir "$LOCK" 2>/dev/null || fail "another ingestion is running, or a stale lock exists: $LOCK"
TMP=""
cleanup() { [[ -z "$TMP" ]] || rm -f -- "$TMP"; rmdir "$LOCK" 2>/dev/null || true; }
trap cleanup EXIT INT TERM

LEDGER="$ROOT/ledger/events.v2.jsonl"
if [[ -s "$LEDGER" ]]; then
  SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
  VERIFY="$ROOT/verify-ledger.sh"
  [[ -f "$VERIFY" && -r "$VERIFY" ]] || VERIFY="$SCRIPT_DIR/verify-ledger.sh"
  [[ -f "$VERIFY" && -r "$VERIFY" ]] || fail "ledger exists but verify-ledger.sh is unavailable; refusing new intake"
  bash "$VERIFY"
fi

BYTES="$(wc -c < "$SOURCE" | tr -d '[:space:]')"
[[ "$BYTES" =~ ^[0-9]+$ ]] || fail "could not determine source size"
(( BYTES <= MAX_BYTES )) || fail "file exceeds maximum size of ${MAX_BYTES} bytes"
HASH="$(sha256sum -- "$SOURCE" | awk '{print $1}')"
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
DEST="$ROOT/quarantine/${STAMP}_${NAME}"
[[ ! -e "$DEST" ]] || fail "destination already exists; retry after reviewing the existing record"
TMP="$(mktemp "$ROOT/quarantine/.incoming.XXXXXX")"
cp -- "$SOURCE" "$TMP"
COPIED_HASH="$(sha256sum -- "$TMP" | awk '{print $1}')"
[[ "$HASH" == "$COPIED_HASH" ]] || fail "copy verification failed; quarantined copy not published"
mv -- "$TMP" "$DEST"
TMP=""

PREV="GENESIS"
if [[ -s "$LEDGER" ]]; then
  PREV="$(tail -n 1 "$LEDGER" | sed -n 's/.*"chain_hash":"\([0-9a-f]\{64\}\)".*/\1/p')"
  [[ "$PREV" =~ ^[0-9a-f]{64}$ ]] || fail "last ledger entry is malformed; manual review required"
fi
CHAIN="$(printf '%s\n%s\n%s\n%s\n%s\n' "$PREV" "$STAMP" "$NAME" "$BYTES" "$HASH" | sha256sum | awk '{print $1}')"
printf '{"timestamp":"%s","decision":"QUARANTINED","filename":"%s","bytes":%s,"sha256":"%s","previous_chain_hash":"%s","chain_hash":"%s","execution":"PROHIBITED"}\n' \
  "$STAMP" "$NAME" "$BYTES" "$HASH" "$PREV" "$CHAIN" >> "$LEDGER"
printf 'VORTEX: Import contained.\nSHA256: %s\nBytes: %s\nLocation: %s\nExecution: PROHIBITED\nLedger: %s\n' "$HASH" "$BYTES" "$DEST" "$LEDGER"
