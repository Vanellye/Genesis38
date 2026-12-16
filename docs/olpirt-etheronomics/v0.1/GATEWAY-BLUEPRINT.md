# OLPIRT Gateway Integration Blueprint v0.1

## 1. Deployment shape

Use a local-first control plane with separate adapters:

- **Browser adapter:** browser extension APIs; user-visible permissions; local policy cache.
- **Android adapter:** ordinary app APIs; optional user-enabled `VpnService`; app sandbox.
- **Internet gateway:** authenticated reverse proxy or service middleware for owned services.
- **Policy service:** signed, versioned rules and capability decisions.
- **Audit service:** append-only, privacy-minimized event records.
- **Update service:** signed manifests, staged rollout, rollback metadata.

A shared API does not mean every platform has the same enforcement capability. Adapters must report supported and unsupported controls explicitly.

## 2. Request path

`Client → TLS endpoint → identity check → request-size/schema validation → rate/replay checks → policy decision → upstream owned service → response validation → audit`

For browser-local checks:

`User action → extension permission check → local URL/metadata inspection → VORTEX finding → visible explanation → user decision`

For Android:

`User enables feature → Android grants documented permission → app configures scoped protection → VORTEX evaluates permitted metadata → user-visible status + revocation`

## 3. Capability model

Each capability grant contains:
- principal and device/service identity;
- resource scope and operation;
- purpose and data categories;
- issue and expiry time;
- policy version;
- revocation handle;
- approver and audit reference.

No wildcard authority by default. Browser host permissions and Android VPN consent are distinct grants and must not be inferred from one another.

## 4. Gateway security controls

- TLS with standard certificate validation.
- Strong service authentication and short-lived scoped credentials.
- Request size, timeout, concurrency, and rate ceilings.
- Schema validation and safe parsing.
- Idempotency keys for retryable operations.
- Replay protection for signed requests.
- Explicit egress destination policy for managed services.
- Secret storage outside source code, prompts, and logs.
- Signed policy bundles with anti-rollback versioning.
- Health checks that disclose status without leaking secrets.

## 5. PONS retirement and migration

PONS is retired from live involvement. The new architecture must not load, call, register, grant authority to, or depend on a PONS service, adapter, agent, plugin, or gateway.

Migration procedure:
1. inventory active manifests, dependency declarations, service registrations, workflows, and deployment configuration in each target branch;
2. classify each reference as active runtime, test fixture, historical documentation, or unrelated identifier;
3. disable active runtime registrations and remove dependency edges on a dedicated feature branch;
4. replace required consent checks with the small AUTHORITY policy contract defined in the architecture;
5. add build-time checks that reject active PONS runtime identifiers;
6. run integration tests and inspect generated manifests;
7. verify deployment configuration and running service inventory before declaring full retirement.

Historical commits and audit evidence remain immutable. A historical mention is not a live integration. No repository-wide purge is declared complete until every relevant branch and deployed environment has been inspected.

## 6. Failure and recovery

- Policy service unavailable: use only a verified, unexpired local policy cache for low-risk checks; sensitive operations fail closed.
- Signature invalid: reject the policy or update bundle.
- Audit sink unavailable: buffer bounded, encrypted, privacy-minimized events; stop high-impact actions if auditability is required.
- Android VPN permission revoked: stop VPN-dependent filtering and clearly report reduced coverage.
- Browser permission revoked: disable the feature requiring that permission.
- Gateway upstream unavailable: return a controlled error; do not silently reroute to an untrusted endpoint.
- Rollback: restore the last verified policy/package and preserve the failure record.

## 7. Rollout order

1. Local mock gateway and synthetic fixtures.
2. Browser extension prototype with minimal permissions.
3. Owned-service gateway in a non-production environment.
4. Android app shell and permission UX.
5. Optional Android VPN proof of concept with clear disclosure.
6. Independent review, staged pilot, rollback rehearsal.
7. Release only after all evidence is attached to the build.


## Quarantine override — 2026-12-16

This blueprint is retained as historical design material only. All gateway ingress/egress, browser and Android adapter activation, peer handshakes, and dependent routes are frozen by GATE-C-QUARANTINE-2026-12-16. No rollout or connection is authorized by this blueprint until a separately reviewed replacement gate receives new owner approval.
