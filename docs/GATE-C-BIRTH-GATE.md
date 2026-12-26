# Gate C Birth-Gate Contract — v2.0

Status: REOPENED / NOT PASSED
Effective: 2026-12-26
Scope: isolated Genesis38 engineering branch only.

## Purpose

Gate C is the controlled birth gate for a locally runnable, observable, recoverable Genesis38 runtime. This v2.0 contract supersedes earlier Gate C acceptance wording on this branch where requirements conflict. Historical records and the protected `main` baseline remain unchanged.

## Required capabilities

1. **Local-first operation** — bind to loopback by default; external binding requires an explicit, separately reviewed configuration.
2. **Deterministic startup** — validate configuration and dependencies before serving; fail closed with actionable diagnostics.
3. **Health and readiness** — expose distinct liveness and readiness checks. Readiness must remain false until required subsystems pass.
4. **Fault containment** — isolate subsystem failures; prevent partial initialization from being reported as healthy.
5. **Recovery** — document clean shutdown, restart, state integrity checks, and rollback to the last known-good build.
6. **Provenance** — record source revision, build toolchain, test commands, timestamps, and artifact hashes for each verification.
7. **Security** — least privilege, no embedded secrets, explicit network allow-listing, and no production credentials in CI.
8. **Reproducibility** — pin toolchain/dependencies where applicable and make verification repeatable from a clean checkout.
9. **Quantum research boundary** — any quantum/entanglement component is an isolated simulator or explicitly identified hardware adapter. Simulated Bell correlations must not be represented as physical entanglement. Hardware access, credentials, and network permissions require separate approval.
10. **Evidence retention** — publish machine-readable test output and a concise verification summary for each hosted run.

## Verification gates

- G0: branch isolation and protected baseline confirmed.
- G1: contract and repository checks pass.
- G2: local runtime tests pass on the supported host.
- G3: hosted CI passes on a GitHub-hosted runner.
- G4: security, recovery, and reproducibility evidence is attached.
- G5: reviewer confirms all required evidence and explicitly approves promotion.

A pass requires every gate. Missing, skipped, stale, or uninspectable evidence is a failure, not an assumed pass. A green documentation-only workflow is not proof that the application runtime works.

## Runner policy

The workflow uses GitHub-hosted `ubuntu-latest` runners to avoid depending on an unregistered self-hosted runner. If repository policy disables hosted runners or minutes are unavailable, the run must remain blocked and the owner must restore hosted-runner availability in repository Actions settings. Do not silently substitute an unverified runner.

## Local verification

Run:

```sh
bash scripts/gate-c/verify.sh
```

This script validates the Gate C contract and workflow prerequisites only. It does not claim runtime, hardware, or quantum-hardware verification.

## Promotion rule

Do not label Gate C PASSED, merge to `main`, deploy, or enable hardware integrations until G0–G5 have inspectable evidence and an explicit review decision.
