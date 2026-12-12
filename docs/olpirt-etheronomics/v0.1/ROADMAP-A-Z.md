# OLPIRT Etheronomics — A–Z Implementation Roadmap

**Baseline:** v0.1 architecture contracts  
**Execution rule:** one bounded milestone at a time; each must include tests, observable evidence, rollback/recovery, and an explicit status.  
**Scope order:** Web, browser, internet-facing owned services, then Android. PC and iOS remain deferred to the scheduled scope review. PONS remains retired from active architecture.

| Track | Workstream | Required deliverable | Status |
|---|---|---|---|
| A | Authority and architecture | Consent, scoped capability, trust boundaries, retired-component policy | Contract documented; runtime enforcement pending |
| B | Bounded automation engine | Persistent jobs, independent instances, scheduler, event triggers, timeout and recovery states | **Prototype implemented; 8 automated tests including HTTP integration passed locally** |
| C | Contracts and schemas | Versioned JSON schemas, input validation, compatibility fixtures | **Implemented; hosted CI verification pending** |
| D | Durable data | SQLite first, PostgreSQL adapter later; migrations, backups, compaction | JSONL prototype only |
| E | Event delivery | Durable inbox/outbox, replay handling, dead-letter review | Basic event trigger only |
| F | Flow orchestration | Dependencies, branching, cancellation, retry policy, human checkpoints | Pending |
| G | Gateway | Authenticated owned-service ingress/egress, TLS, rate and replay controls | Contract documented; implementation pending |
| H | Human approvals | Preview, approve/deny, expiry, separation of duties | Pending |
| I | Identity | Users, service identities, sessions, device registration | Pending |
| J | Job scheduling | Calendar/cron schedules, timezone rules, missed-run policy | Interval prototype only |
| K | Key management | Secret vault adapter, rotation, signing, revocation | Pending |
| L | Ledger integrity | Hash chaining, export, retention, tamper-evidence verification | Append-only JSONL; tamper evidence pending |
| M | Metrics and telemetry | Health, latency, queue depth, failure rates, privacy-safe metrics | Basic health route only |
| N | Navigation and browser | Permission-minimal extension, user-initiated page checks | Pending |
| O | Observability | Structured logs, traces, instance timelines, operator diagnostics | Instance snapshots only |
| P | Privacy | Data classification, retention, deletion/export, redaction | Design constraints documented |
| Q | Quotas and isolation | Per-user quotas, concurrency budgets, CPU/memory ceilings | Global concurrency cap only |
| R | Recovery | Crash recovery, backup restore, replay and rollback rehearsals | Interrupted-instance handling tested |
| S | Security | Threat model, dependency policy, fuzzing, penetration review | Local auth smoke test; independent review pending |
| T | Testing | Unit, integration, contract, chaos, browser and Android test suites | 7 engine tests; 1 HTTP integration test |
| U | User interface | Control dashboard, workflow editor, instance inspector, learning guide | Pending |
| V | VORTEX | Defensive event ingestion, triage, reversible isolation, explainability | Contracts documented; runtime pending |
| W | Web knowledge environment | Dual-surface website, BFF, cultural atlas, ethical research, science and creation labs | **Migration/launch contract documented; implementation pending** |
| X | eXport and interoperability | Open data export, import validation, portable workflow definitions | Pending |
| Y | Yield and agricultural continuity | Regional knowledge, sustainable practice evidence, cooperative planning | Pending |
| Z | Zero-trust Android adapter | Permission-visible app integration, scoped device controls, revocation | Pending; after Web gates |

## Cross-repository Ɣơ / .og dependency

The existing CodEXgen baseline has a checked-in Ɣơ/2 bit-glyph codec and a separate OG/0 base-5 envelope. Historical notes also describe conflicting Ɣơ/1 nibble-pair and 11-bit definitions. A dedicated authority gate is documented on `Vanellye/CodEXgen` branch `feature/yoro-og-contract-authority-20261212`. Do not implement or emit a new Ɣơ/1 `.og` profile until the original mapping, framing, and golden fixtures are recovered and cross-language parity passes. Existing profiles remain separate and unchanged.

## Website migration gate

`WEBSITE-MIGRATION-LAUNCH.md` defines the separate Etheronomics site, operational Control Plane, same-origin backend-for-frontend, secure session boundary, content migration, and staged launch gates. It is a migration contract, not a deployed website. The existing Genesis 38 root page remains untouched. Public launch remains blocked until identity/BFF, durable storage, event delivery, security review, backup/restore, and explicit deployment approval pass.

## Current C milestone acceptance

Implemented on the feature branch:
- versioned job-definition and event-envelope contracts (`1.0.0`);
- strict rejection of unknown job and trigger properties;
- bounded identifiers, intervals, timeouts, and event payload sizes;
- plain-object JSON payload validation and safe instance-input cloning;
- JSON Schema documents and contract regression tests.

The C gate remains `IMPLEMENTED / VERIFICATION_PENDING` until the hosted test workflow passes. Schema files are published as contracts; runtime validators are authoritative in this dependency-free Node.js slice.

## Current B milestone acceptance

The B prototype currently provides:
- persistent job definitions and instance lifecycle records;
- interval and event triggers;
- idempotency-key deduplication for event instances;
- bounded concurrency and per-job timeout;
- cooperative abort signaling;
- exclusive single-process ledger lock;
- restart handling that marks queued/running instances as `INTERRUPTED` instead of silently rerunning them;
- local-only authenticated HTTP API and health route.

Local verification performed:
- Node.js syntax checks passed;
- 7/7 engine regression tests passed;
- HTTP integration test passed for health, unauthorized rejection, job registration, event enqueue, and instance completion.

## Explicit non-guarantees

This prototype is not a distributed scheduler, exactly-once side-effect system, public internet gateway, browser automation service, Android security product, or production-ready multi-user platform. It must not be exposed directly to the public internet. Before production, complete durable database storage, multi-user authorization, signed policy, idempotent integration adapters, backup/restore, rate limiting at the gateway, and independent security review.

## Advancement rule

A track moves from `PENDING` to `IMPLEMENTED` only when code exists. It moves to `VERIFIED` only when reproducible tests pass and evidence is attached. It moves to `DEPLOYED` only after an explicitly approved deployment and post-deployment health check. Documentation alone never passes an implementation gate.
