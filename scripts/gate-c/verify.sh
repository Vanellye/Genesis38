#!/usr/bin/env bash
set -euo pipefail

contract="docs/GATE-C-BIRTH-GATE.md"
workflow=".github/workflows/gate-c.yml"

fail() { printf 'FAIL: %s\n' "$*" >&2; exit 1; }
pass() { printf 'PASS: %s\n' "$*"; }

[[ -s "$contract" ]] || fail "Gate C contract missing or empty"
[[ -s "$workflow" ]] || fail "Gate C workflow missing or empty"

for phrase in   "Status: REOPENED / NOT PASSED"   "Local-first operation"   "Deterministic startup"   "Fault containment"   "Provenance"   "Quantum research boundary"   "Evidence retention"   "G0:" "G1:" "G2:" "G3:" "G4:" "G5:"   "Do not label Gate C PASSED"; do
  grep -Fq "$phrase" "$contract" || fail "Contract requirement absent: $phrase"
done
pass "Gate C contract contains all required acceptance controls"

grep -Fq "runs-on: ubuntu-latest" "$workflow" || fail "Hosted runner is not explicitly configured"
grep -Fq "bash scripts/gate-c/verify.sh" "$workflow" || fail "Workflow does not execute the local contract verifier"
grep -Fq "pull_request:" "$workflow" || fail "Pull request trigger missing"
grep -Fq "workflow_dispatch:" "$workflow" || fail "Manual trigger missing"
pass "Hosted workflow uses GitHub-hosted runner and required triggers"

git diff --check
pass "Git whitespace/error check"
printf 'RESULT: contract-and-workflow checks passed; runtime Gate C remains UNVERIFIED.\n'
