# Runtime verification snapshot

**Version:** 0.1.0  
**Status:** Prototype committed; local verification passed; hosted CI run pending.

## Local evidence

- Node.js 22 syntax checks passed for `src/engine.mjs` and `src/server.mjs`.
- Engine regression suite: 5 passed, 0 failed.
- HTTP smoke test: health route returned 200; unauthenticated API request returned 401; authenticated job registration returned 201; event submission returned 202; drain returned a succeeded instance.

## Safety and scope

The service binds to loopback only, uses one operator bearer token, limits request bodies to 64 KiB, and executes only explicitly registered handlers. It is not approved for public exposure or production use.

## Remaining verification

- Hosted GitHub Actions result for `.github/workflows/olpirt-automation.yml`.
- API integration tests committed into the automated suite.
- Schema validation, persistent database adapter, recovery/backup rehearsal, and security review.
