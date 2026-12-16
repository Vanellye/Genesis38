# Gate C Quarantine Order — 2026-12-16

**Authority:** GATE-C-QUARANTINE-2026-12-16  
**Operational state:** QUARANTINED / FROZEN / DENY ALL NETWORK OPERATIONS  
**Release state:** NOT AUTHORIZED

This order supersedes every earlier Gate C status, stage completion statement, rollout plan, and implementation permission for operational purposes. Historical source, commits, ledgers, packet stores, keys, tests, and reports remain preserved.

## Scope

- Genesis38 Gate C contract/runtime automation core.
- All job registration, event ingress, scheduling, dispatch, execution, health and HTTP routes.
- Gateway ingress/egress, peer sync, network transports and all handshakes.
- CodEXgen SQEIB endpoint server/client, packet exchange and peer-sync handshake.
- Particle P1–P6 runtime integration, publication, rendering adapters and cross-track routes.
- Browser, Android, web, Termux, cloud, local, hosted and future adapters dependent on Gate C.
- Every fork, alias, replacement, or new implementation claiming Gate C authority.

## Enforcement in this branch

1. runtime/automation-core/src/gate-c-quarantine.mjs provides an immutable frozen policy.
2. runtime/automation-core/src/server.mjs invokes the guard before token handling, ledger lock acquisition, scheduler creation, or HTTP listener startup.
3. The listener does not start. All health and /v1 routes are unavailable.
4. The server cannot be unfrozen by an environment variable, bearer token, request header, API call, workflow, or handshake.
5. CodEXgen SQEIB TCP entrypoints have a corresponding fail-closed guard, blocking client and server startup before database creation, socket bind, or peer connection.

## Preserve history; do not purge

- Do not delete or rewrite past commits, source, test fixtures, stores, keys, event records, lineage, or audit logs.
- Do not replay old handshakes, rotate keys, issue credentials, compact stores, or migrate data during quarantine.
- Keep old claims visible as historical records. This order controls current and future operational authority.
- Do not classify prior work as malicious merely because it is quarantined.

## Future work and replacement gate

No Gate C-dependent implementation may be started, deployed, merged, enabled, or given credentials. Allowed work is limited to read-only inventory, preservation, independent threat review, and designing a replacement gate without activating it.

The replacement must be built brick by brick from reviewed foundations: source provenance, versioned contracts, least-privilege identity, explicit human approval, bounded execution, independently retained audit evidence, replay protection, recovery tests, and rollback. It must not inherit old Gate C routes, handshakes, tokens, keys, or approvals.

Reopening any capability requires a new explicit owner decision, a separately reviewed source change, negative tests proving all quarantine boundaries, a new authority record, and a staged verification plan. No prior approval automatically carries forward.

## Limits of this action

This commit enforces source-level quarantine in the named branches. It does not remotely stop an already-running process, remove a deployed copy, or control external forks, private clones, or services outside these repositories. Any such deployment must be separately identified and stopped by its operator. No external endpoint was contacted or shut down here.
