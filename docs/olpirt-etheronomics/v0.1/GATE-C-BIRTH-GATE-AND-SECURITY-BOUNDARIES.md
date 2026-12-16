# Genesis38 Runtime Gate C — Birth Gate and Security Boundaries

Status: SUPERSEDED — QUARANTINED / FROZEN by GATE-C-QUARANTINE-2026-12-16. Historical details below are preserved as historical evidence, not operational authorization.

This gate controls when downstream particle work may be treated as an integrated or releasable Genesis38 capability.

## Gate order
1. C — contract verification: Node 22 syntax checks; deterministic unit and HTTP regression tests; job/event schema parity; rejection tests for invalid fields, bounds, payloads, and unknown handlers.
2. D — durable storage: transactional database adapter, schema migrations, crash consistency, backup/restore, and recovery rehearsal.
3. E — durable event delivery: inbox/outbox, replay protection, idempotency, dead-letter review.
4. F onward — workflows and authorized integrations: approval checkpoints, scoped identity, gateway, observability, and client adapters.

No particle renderer, catalogue, symbolic envelope, or cross-track adapter is considered a Genesis38 runtime deliverable until C passes. Existing particle files on the feature branch remain isolated prototypes and are not promoted by this document.

## Current substrate facts
- The HTTP service binds to 127.0.0.1; it is a local-only prototype.
- It has no TLS listener. Do not expose it to a network or treat loopback binding as remote transport security.
- It uses one operator bearer token; no master encryption key or key-fragment system is implemented in this runtime.
- The current JSONL ledger is append-oriented and calls file sync, and a process lock prevents concurrent writers. It has no hash chain, signed checkpoint, external witness, or verified anti-rollback mechanism. It must not be described as tamper-evident yet.
- Even a future hash chain alone cannot prevent full rollback or tail deletion if an attacker controls the only copy. Truncation/rollback detection requires an independently retained checkpoint or witness.

## Required integrity design before durable-storage approval
- Each record must carry a monotonic sequence, canonical event digest, previous-record digest, and explicit schema version.
- Verify the full chain on open and before append; fail closed on malformed, missing, reordered, or mismatched records.
- Periodically publish signed checkpoints to an independently administered location. Keep checkpoint credentials separate from the runtime host.
- Use an external monotonic witness or independently retained checkpoint history to detect restoration of an older valid prefix.
- Test edits, reordering, insertion, truncation, tail deletion, full-file rollback, interrupted writes, and restoration from backup.
- Clearly distinguish tamper-evident from tamper-proof. No single-host ledger can guarantee resistance to an administrator with control of all copies and keys.

## Key custody and recovery requirements
There is no master key in the current runtime. Do not invent one or derive one from the bearer token.
- For future encryption, use a reviewed platform KMS/HSM or operating-system keystore for key-encryption keys; do not create a custom cryptographic primitive.
- Encrypt data keys with a separately managed key-encryption key. Back up key material independently from the database and test recovery with a documented ceremony.
- If split custody is required, use a reviewed threshold-secret-sharing implementation and independent custodians. Protect each share separately; record share identifiers and recovery policy, never share values.
- Rotate keys with versioned metadata and a tested re-encryption/restore path. Log key version and operation provenance, never secret material.
- Threshold schemes reduce single-person or single-location compromise risk; they do not make key pieces tamper-proof.

## Birth-gate evidence required
- Passing GitHub Actions run for the exact candidate commit.
- Complete logs and test summary retained as inspectable evidence.
- Repeated local test run on the same commit and Node major version.
- Review of contract schemas against runtime validators.
- No open critical or high-severity defects in gate-C scope.
- Explicit human review of the exact commit before downstream integration.

## Current blocker
The hosted OLPIRT Automation Core and Genesis 38 registry integrity runs have failed. The GitHub job-step response contains no steps and the log endpoint returns BlobNotFound; therefore the failure cannot yet be attributed conclusively. The interval-bound assertion mismatch and timeout/abort race were corrected on the feature branch, but the subsequent hosted run still failed. Gate C remains blocked until actionable diagnostics and a passing run are obtained.

## Release rule
A failed, unavailable, or unverifiable check is not a pass. No production deployment, remote listener, key provisioning, database migration, or particle integration is authorized by this specification.

## Verification checkpoint — 2026-12-12

- Exact runtime source and test files fetched from candidate commit c36d09e84165f410c6fa76cafeec31a1565f5f8f were recreated in an isolated local test directory and executed with Node v22.16.0: 12 tests passed, 0 failed.
- The settings/registry integrity predicates were independently recomputed against the fetched pet-settings.json and registry.json: 19 of 19 predicates passed. The Python verify.py script itself has not yet been executed in a local Python 3.12 environment.
- Hosted runs 48993706763 (OLPIRT Automation Core) and 48993706479 (Genesis 38 registry integrity) both concluded failure. The job API returned null step data, no artifacts were available, and log retrieval returned BlobNotFound. The cause remains unconfirmed.
- Therefore C is locally positive but not hosted-green; release gate C remains BLOCKED.


## Verification checkpoint — 2026-12-12, diagnostic retry

- Run 48994582683 was retried as attempt 2. It still concluded failure; the latest job record had `steps: null`, the steps endpoint returned an empty list, no artifacts were listed, and log retrieval returned Azure `BlobNotFound`.
- The workflow definition is confirmed `active` (workflow ID 440098075).
- Added a runner-preflight diagnostic step, explicit `workflow_dispatch` trigger, bounded job timeout, and an always-run diagnostic artifact upload in `.github/workflows/verify.yml` at commit `0d477c1fe9e8de4f00a515d3a8fabb8e9f002dcd`.
- The resulting push run 48994951654 also failed immediately. Its job record again had `steps: null`, no artifacts were listed, and log retrieval returned `BlobNotFound`.
- This narrows the observable issue: the failure occurs before any workflow step is exposed by the Actions job/log APIs, including the new preflight step. It does **not** prove a runner, permissions, source-code, or GitHub service root cause.
- The added diagnostics are ready to capture evidence if a future attempt reaches the runner. Gate C remains **BLOCKED**. Do not infer a passing validation from the earlier local 12/12 result.


## Verification checkpoint — 2026-12-12, runner assignment evidence

- Inspected the full Actions job record for run 48994998766, attempt 1, job 150697970279. It reports `runner_id: 0`, empty `runner_name`, `runner_group_id: 0`, `runner_group_name: ""`, requested label `ubuntu-latest`, and `steps: []`.
- The job was created at 16:01:56Z and completed at 16:01:58Z with conclusion `failure`; no runner identity was assigned in the returned record.
- The workflow definition itself is present and active, and the fetched candidate workflow parses as YAML-shaped text with the expected push, pull_request, and workflow_dispatch triggers and a single ubuntu-latest job. This is not proof that GitHub accepted or dispatched the job to a runner.
- The job-log endpoint returned HTTP 404 with Azure `BlobNotFound`; the run artifact listing returned zero artifacts. The configured preflight step therefore did not produce evidence.
- Evidence now points to failure before runner assignment, rather than a failure inside `verify.py`, checkout, or the diagnostic shell commands. The precise upstream cause remains unproven: available data does not distinguish Actions service/runner allocation, account or repository execution restrictions, usage/billing limits, or another dispatch policy.
- Do not change application code, swap runner images, disable security controls, or deploy around this gate without evidence. The next required diagnostic is GitHub-side run/check annotations and account/repository Actions eligibility or Support-side runner-dispatch telemetry. This connector did not expose those annotations or administrative settings.
- Gate C remains **BLOCKED**. No runtime enforcement, key provisioning, account restriction, device disconnection, or deployment was performed.


## Verification checkpoint — 2026-12-12, cross-account hosted execution comparison

- The primary-account repository `Vanellye/Genesis38` is a fork of `vanellyetm-ux/Genesis38`. The latest primary-account run 48995541591 (job 150699725841) again failed in two seconds with runner ID 0, empty runner identity, no steps, no logs, and no artifacts.
- A second primary-account repository, the non-fork `Vanellye/CodEXgen`, independently showed the same pre-runner pattern on run 48994918794: all five jobs completed as failures with `steps: null` and no runner execution evidence. This weakens a fork-only explanation and points toward an account- or GitHub-App-installation-scoped Actions execution restriction affecting the primary account. The exact restriction is not exposed by the available connector and is not yet proven.
- The connected secondary account's upstream repository `vanellyetm-ux/Genesis38` has a successful hosted Actions run on main: run 46726464127, job 142925701796, commit `951d4d11f55fe88633551650e0ca89bff6312947`. The job received a hosted Ubuntu 26.04 runner, completed checkout and Python 3.12 setup, executed `verify.py`, and reported `VERIFY PASSED`. The log is available and confirms the secondary account's hosted runner path is operational.
- This is an independent hosted baseline result, not a pass for the primary-account candidate branch: the tested commit is upstream main, not the candidate commit `4258618a116998f6b0bbc90d58fdc35452c85164`.
- An attempt to create an isolated mirror branch in the secondary-account upstream repository was rejected by the GitHub App integration with HTTP 403 `Resource not accessible by integration`. No branch or file was created there.
- Diagnosis: current evidence points away from Genesis38 application code, Python validation, or runner-image incompatibility as the cause of the immediate primary-account failures. The remaining likely scope is primary-account Actions eligibility, billing/usage state, repository Actions policy, or GitHub App installation permissions. The exact setting requires account/repository settings access or GitHub Support telemetry.
- Do not bypass the gate or change runtime authorization to compensate for an unverified hosting restriction. Gate C remains **BLOCKED** until the exact candidate receives a successful hosted run or an equivalent independently inspectable execution result.
