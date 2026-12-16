# OLPIRT Continuity — Implementation Gates

Status: **ORDERED WORK PLAN; NOT ALL GATES IMPLEMENTED**

This plan sequences Ɣơ/.og, persistence, event delivery, workflow orchestration, and the dual-surface website. Each gate produces inspectable evidence before the next gate is accepted.

## Gate 0 — Freeze interfaces

- Pin repository, branch, commit, Node runtime, and supported adapter versions.
- Preserve existing branches and release artifacts.
- Record profile authority and compatibility status for Ɣơ/.og; do not invent or conflate formats.
- Require contract fixtures before any consumer implementation.

## Gate 1 — Ɣơ / .og authority and contracts

- Recover the authoritative v0.1 mapping, header, framing, and `.og` envelope from source history and golden fixtures.
- Publish immutable, versioned schemas and runtime validators.
- Add positive, negative, boundary, malformed-input, and deterministic round-trip fixtures.
- Run cross-language parity for JavaScript, Kotlin, and Python.
- No writer or migration until the authority and parity gates pass.

## Gate 2 — Durable storage

Replace the prototype JSONL-only persistence with a transactional storage interface and a tested SQLite adapter for single-node operation; keep a path to PostgreSQL for multi-user hosted operation. Required controls:

- explicit schema migrations with checksums and forward-only migration IDs;
- atomic job, event, instance, approval, and audit writes;
- unique idempotency constraints;
- indexes for due jobs, event delivery, and instance status;
- WAL/locking policy and bounded busy retries;
- encrypted backup strategy, restore rehearsal, retention, and export;
- crash-injection tests around commit boundaries.

The storage adapter must preserve the existing public engine contract and must not silently change the on-disk ledger format.

## Gate 3 — Durable event delivery

- Persist event inbox before acknowledging receipt.
- Persist outbox records in the same transaction as state changes.
- Deduplicate with unique event IDs and scoped idempotency keys.
- Track attempts, lease expiry, retry schedule, and dead-letter state.
- Make replay explicit, bounded, observable, and approval-gated for side-effecting handlers.
- Document at-least-once delivery; never claim exactly-once external side effects.

## Gate 4 — Workflow orchestration

- Model workflows as versioned DAGs with validated input/output contracts.
- Support dependencies, conditional branches, bounded retries, cancellation, deadlines, concurrency and resource quotas.
- Persist every transition and approval decision.
- Require human approval for external writes, account changes, public publication, device installation, and other consequential actions.
- Enforce handler allowlists; no arbitrary shell or code execution through the API.

## Gate 5 — Website and BFF

- Separate the public knowledge surface from private operational controls.
- Use same-origin BFF, secure sessions, CSRF defenses, scoped roles, server-held credentials, and audit events.
- Connect actual workflow, event, storage, and knowledge APIs; avoid simulated counters or decorative-only controls.
- Provide source provenance, learning paths, and explainable task histories.

## Gate 6 — Deployment and continuity

- Build immutable artifacts with recorded commit and dependency provenance.
- Run contract, unit, integration, security, accessibility, load, backup/restore, and rollback tests.
- Stage in private preview, verify observability and alerting, then require explicit approval for public deployment.
- Keep main untouched until a separately reviewed merge is requested.

## Current verified boundary

The automation prototype currently uses a single-process JSONL event ledger, a local lock, in-process scheduler, bounded handler concurrency, and loopback-only HTTP listener. This is useful for a local prototype but does not yet meet Gate 2, 3, 4, or 5 production requirements. The contract implementation on the feature branch still requires a passing hosted CI run before it is treated as verified.


## Quarantine override — 2026-12-16

This ordered work plan is now non-operational. Gate C and all dependent implementation gates, routes, handshakes, adapters, and deployments are QUARANTINED / FROZEN. Only read-only inventory, preservation, independent review, and non-operational replacement-gate design may continue. This override supersedes earlier permission to continue isolated feature work.
