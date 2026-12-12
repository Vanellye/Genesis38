# OLPIRT Automation Core v0.1

A local-first, persistent workflow-instance runtime. It is an executable engineering prototype, not a distributed production scheduler and not a browser automation agent.

## Requirements

- Node.js 20 or newer
- No third-party runtime dependencies
- A private writable directory for the JSONL ledger

## Run

```sh
export OLPIRT_API_TOKEN="$(node -e 'console.log(require("node:crypto").randomBytes(32).toString("hex"))')"
export OLPIRT_LEDGER_PATH="$PWD/data/automation-events.jsonl"
npm test
npm start
```

The HTTP server binds to `127.0.0.1` only. `/health` is public and reveals no secrets. All `/v1/*` routes require `Authorization: Bearer $OLPIRT_API_TOKEN`. The built-in `payload.echo` handler is a safe fixture, not an integration connector.

## Versioned contracts

Contract version `1.0.0` is enforced before job registration and event enqueue. The runtime rejects unknown job/trigger properties, unsafe identifiers, invalid timeout/interval bounds, non-object event payloads, and payloads larger than 64 KiB. JSON Schema documents live in `schemas/`; dependency-free runtime validators live in `src/contracts.mjs`. Contract fixtures are exercised by `node --test`.

## API

- `GET /health`
- `GET /v1/jobs`
- `GET /v1/instances`
- `POST /v1/jobs` — register a job with `jobId`, `handler`, `trigger`, and optional `timeoutMs` / `enabled`.
- `POST /v1/events/{eventName}` — enqueue matching event jobs; supply `Idempotency-Key` for stable deduplication.
- `POST /v1/drain` — execute queued work and return instance snapshots.

Example job:

```json
{
  "jobId": "research.fixture",
  "handler": "payload.echo",
  "trigger": { "type": "event", "name": "research.completed" },
  "timeoutMs": 5000
}
```

## Guarantees in this prototype

- Job definitions and instance transitions are appended to a JSONL ledger and synced to disk.
- One process owns a ledger at a time; an exclusive lock prevents concurrent writers.
- Event deliveries with the same job ID and idempotency key do not create duplicate instances.
- Interval schedules advance durably before an instance is enqueued.
- Handler execution is bounded by configured concurrency and timeouts.
- A process restart marks queued/running instances `INTERRUPTED`; it does not silently repeat possibly side-effecting work.
- Handlers are explicitly registered functions. The API cannot submit arbitrary shell commands or code.

## Known limits — not production-ready yet

- JSONL storage is single-node and intended for small pilots; no database compaction, replication, backup orchestration, or distributed lease service exists yet.
- The timer is process-local. Multiple replicas must not share this ledger; distributed scheduling is a later milestone.
- A timed-out handler receives an abort signal, but a handler that ignores it may continue running. Handlers must be cooperative and idempotent.
- The runtime does not promise exactly-once external side effects. Integrations need idempotency keys, outbox/inbox patterns, and reconciliation.
- No user accounts, role-based access control, browser automation, external integrations, web UI, or Android adapter is included in this slice.
- The token is a single local operator credential; rotate it and keep it out of source control and logs.
- Do not expose this listener to the public internet. Put a separately reviewed authenticated gateway in front before any remote access.

## Next gates

1. Contract/schema validation and migration versioning.
2. SQLite/PostgreSQL storage adapter and recovery/compaction tests.
3. Durable retries with dead-letter review and operator approval.
4. Multi-user identity, scoped capabilities, token rotation, and audit export.
5. Browser integration in a permission-minimal test extension.
6. Owned-service gateway integration and synthetic end-to-end tests.
7. Android adapter after web contracts and security review pass.
