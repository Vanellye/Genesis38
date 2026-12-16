# Runtime verification snapshot

**Version:** 0.1.0  
**Status:** B prototype previously passed local checks; C contract implementation committed; latest hosted CI verification pending.

## Local evidence

- Node.js 22 syntax checks passed for `src/engine.mjs` and `src/server.mjs`.
- Engine and HTTP integration suite: 8 passed, 0 failed.
- HTTP integration test covers health, unauthorized rejection, authenticated job registration, event submission, and successful instance completion.

## Safety and scope

The service binds to loopback only, uses one operator bearer token, limits request bodies to 64 KiB, and executes only explicitly registered handlers. It is not approved for public exposure or production use.

## Remaining verification

- Hosted GitHub Actions result for `.github/workflows/olpirt-automation.yml`.
- API integration tests committed into the automated suite.
- Hosted CI result for the C contract changes.\n- Persistent database adapter, recovery/backup rehearsal, and security review.


## Quarantine override — 2026-12-16

**Status: QUARANTINED / FROZEN.** This status supersedes earlier prototype and verification claims for operational purposes. The automation-core HTTP entrypoint now fails closed before credentials, ledger, scheduler, or listener initialization. Historical engine code and tests are preserved as evidence only; no HTTP route or job/event execution is authorized. See docs/olpirt-etheronomics/v0.1/GATE-C-QUARANTINE-ORDER.md.
