# OLPIRT Etheronomics — Unified Architecture Specification

**Version:** 0.1 (draft)  
**Status:** Architecture and implementation contracts; not a deployed antivirus or operating system  
**Repository:** `Vanellye/Genesis38`  
**Branch:** `feature/vortex-ethics-foundation-20261212`  
**Initial targets:** Web, browser, internet-facing services, Android OS user-space  
**Deferred targets:** PC and iOS, to be reconsidered at the scheduled scope review  
**Architecture rule:** PONS is retired and has no live role, authority, dependency, gateway, adapter, agent, or provider position in this design.

## 1. Purpose

OLPIRT is the organizing architecture for a privacy-preserving, verifiable platform. Etheronomics is its metaphor for the disciplined movement of information, computation, trust, and resources through independently testable boundaries. The metaphor does not imply supernatural power, invisible energy transfer, or control over external networks.

The first release is a **user-space security and gateway platform**, not a replacement kernel and not a claim of universal protection. It will begin with browser-visible safeguards, controlled web-service gateways, and Android-compatible protection that respects Android's permission model.

## 2. Scope and exclusions

### Included in v0.1
- Web application security and secure service-to-service communication.
- Browser extension / browser integration with narrow permissions.
- Internet gateway contracts for services and devices the operator owns or is authorized to administer.
- Android application and optional user-approved local VPN-based filtering where supported.
- VORTEX detection, triage, quarantine proposals, recovery, and audit contracts.
- Signed policy and rule updates, reproducible builds, and test fixtures.

### Deferred
- PC-specific shell, kernel, driver, desktop firewall, and endpoint agent work.
- iOS-specific app, Network Extension, and distribution work.
- Root-level Android controls, firmware changes, kernel hooks, unrestricted packet interception, or universal port blocking.
- Any remote scanning or enforcement outside an explicitly authorized scope.

### Not promised
- Perfect detection, zero false positives, zero data loss, guaranteed prevention, or protection against every unknown threat.
- Automatic control of the public internet or third-party devices.
- A new kernel or complete operating system in v0.1.

## 3. Architecture principles

1. **Authority is explicit.** Each operation is tied to a user, service identity, device, scope, capability, expiry, and audit record.
2. **Least privilege.** Browser permissions, Android permissions, network routes, and service credentials are minimized.
3. **Evidence before action.** A signal is not a verdict; confidence and uncertainty remain visible.
4. **Safe containment.** Prefer reversible rate limits, session isolation, and quarantine over deletion or retaliation.
5. **Privacy by design.** Collect only the metadata and content needed for a declared protection purpose.
6. **Signed change.** Rules, policies, packages, and releases require integrity verification and provenance.
7. **Human control.** High-impact changes require an explicit preview and approval.
8. **Graceful failure.** If policy, identity, or integrity cannot be checked, sensitive actions fail closed; ordinary connectivity behavior is separately configurable.
9. **Continuity through compatibility.** Versioned interfaces, migrations, test fixtures, and rollback preserve working implementations.
10. **No self-expansion of authority.** Agents and services cannot grant themselves new permissions.

## 4. Etheronomics vocabulary

These are engineering metaphors with concrete software meanings:

| Current | Engineering meaning | Required evidence |
|---|---|---|
| LUX | Source clarity and provenance | Source ID, signer, digest, acquisition record |
| AETHER | Replaceable abstraction boundary | Versioned interface and adapter conformance tests |
| VELUM | Privacy boundary | Data minimization, retention, access logs |
| LIBERTAS | User/provider independence | Export, revoke, replace, and rollback paths |
| RESONANCE | Consistency across services | Correlation IDs, schema compatibility, reconciliation |
| SANCTUARY | User-controlled safe operation | Consent UI, recovery path, understandable status |

The retired PONS concept is not carried forward under another name. Authorization is implemented as a small, independently auditable policy function, not as a privileged bridge or network actor.

## 5. System layers

| Layer | Name | Responsibility |
|---|---|---|
| L1 | VOID | Null safety, bounds, explicit error states |
| L2 | GENESIS | Build identity, bootstrapping, device/app manifests |
| L3 | ESSENCE | Hashes, signatures, provenance, integrity |
| L4 | AUTHORITY | Consent, capability checks, scoped approvals |
| L5 | VORTEX | Detection, triage, containment, remediation proposals |
| L6 | ERIA | Bounded orchestration and tool routing |
| L7 | Ɣơ | Symbolic encoding and compatibility research |
| L8 | PANTHEON | Typed knowledge and metadata catalog |
| L9 | STRIDE | Scheduling, quotas, process/resource isolation |
| L10 | SANCTUARY | Browser/Android user interface and controls |
| L11 | ASCENSION | Verified updates, migrations, release and rollback |

Each layer has an owner, semantic version, schema, test suite, and failure policy. Cross-layer calls use explicit contracts.

## 6. Trust model

Every protected operation evaluates three independent dimensions:

- **Origin:** who supplied the object or request, and through what channel?
- **Integrity:** does the digest, signature, and schema validate?
- **Authority:** is this principal permitted to perform this operation on this resource now?

All three must pass for a trusted operation. Missing evidence yields `UNKNOWN` or `QUARANTINED`, not implicit trust. A VORTEX score may prioritize review but cannot alone authorize destructive or irreversible action.

## 7. Target architecture

### Web and browser
- Browser extension with minimum required permissions; optional host permissions requested only when a user enables a feature.
- URL and redirect validation, certificate/error visibility, download reputation checks, and user-initiated page inspection.
- No silent collection of browsing history, form contents, credentials, or private page data.
- Browser integration must use supported extension APIs and platform security boundaries.
- Content inspection is limited to data the user explicitly asks the extension to inspect or data available under clearly disclosed permissions.

### Internet and service gateway
- Authenticated ingress and egress for owned services.
- TLS remains end-to-end where practical; no unauthorized TLS interception or certificate substitution.
- Service identity, scoped tokens, request-size limits, schema validation, rate limits, replay protection, and auditable policy decisions.
- DNS and destination checks operate only within the configured, authorized device/service scope.
- No scanning, probing, blocking, or traffic interception of third-party systems without authorization.

### Android
- Start as a normal Android app using documented APIs and the app sandbox.
- Use Android's user-visible permission and consent flows.
- Optional `VpnService` integration only after the user explicitly enables it; clearly disclose routing, data handling, and limitations.
- Do not claim system-wide port control: Android does not expose a universal, unrestricted firewall API to ordinary apps.
- No root requirement, hidden accessibility use, stealth persistence, or device-owner enrollment without an explicit managed-device setup.
- Background work must comply with Android lifecycle, battery, and foreground-service requirements.

## 8. Growth and continuity model

Growth means compatible, evidence-backed capability expansion—not unrestricted self-modification.

Every proposed capability passes:
1. problem statement and threat model;
2. interface and permission definition;
3. synthetic tests and negative tests;
4. independent review;
5. opt-in pilot;
6. compatibility and resource measurements;
7. staged release with rollback;
8. post-release verification.

Predictions are recorded as hypotheses with confidence, assumptions, and disconfirming tests. A forecast never substitutes for test evidence. Existing work remains `PENDING_VERIFICATION` until its actual artifacts, tests, and runtime behavior are inspected.

## 9. Initial delivery milestones

- **E0 — Architecture freeze:** this specification and visual map reviewed.
- **E1 — Contract baseline:** schemas for identity, capability, policy, threat event, quarantine, and audit.
- **E2 — Browser prototype:** permission-minimal extension and local mock gateway.
- **E3 — Gateway prototype:** authenticated service gateway with signed configuration and synthetic traffic tests.
- **E4 — Android prototype:** user-visible app shell; optional VPN prototype only after platform review.
- **E5 — VORTEX simulator:** deterministic synthetic threat fixtures, false-positive tests, safe quarantine/release.
- **E6 — Integration:** cross-component compatibility, offline behavior, resource budgets, and rollback tests.
- **E7 — Security review:** independent review and signed release evidence.

No milestone is passed by documentation alone.

## 10. Operational safety

- Default response to uncertain activity: observe, rate-limit if policy permits, and request review.
- Quarantine is reversible, scoped, and records the original hash and reason.
- No destructive retaliation, unauthorized decryption, credential harvesting, covert propagation, self-replication, or hidden persistence.
- No automatic permanent ban of a person or external organization based solely on model output.
- Preserve evidence while minimizing personal data; define retention and deletion policies.
- Every enforcement decision has a reason code, policy version, scope, expiry, and recovery path.

## 11. Acceptance criteria

v0.1 is ready for implementation review when:
- all interfaces are versioned and documented;
- no retired bridge or provider is referenced as an active runtime dependency;
- browser permissions are demonstrably minimal;
- Android limitations and consent are represented accurately;
- gateway identity, scope, expiry, and revocation are tested;
- VORTEX can distinguish benign, malicious, and unknown fixtures;
- quarantine and release are reversible and audited;
- signed updates reject tampered packages;
- offline, clock-skew, malformed-input, and partial-failure tests pass;
- PC and iOS remain outside the initial implementation scope.

**Foundational maxim:** Make the path visible. Keep authority bounded. Protect the user. Verify each change. Grow only through evidence.
