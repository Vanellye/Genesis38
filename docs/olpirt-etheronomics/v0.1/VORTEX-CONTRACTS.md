# VORTEX v0.1 — Antivirus and Threat-Response Contracts

**Status:** Proposed interfaces; implementation and security review pending.

## 1. Threat event

```json
{
  "schema": "vortex.threat-event/0.1",
  "event_id": "uuid",
  "observed_at": "RFC3339 timestamp",
  "scope": {
    "kind": "browser|android-app|owned-service|local-device",
    "resource_id": "opaque local identifier"
  },
  "signal": {
    "category": "malformed-input|known-indicator|behavior-anomaly|port-exposure|policy-violation|unknown",
    "evidence_refs": ["digest-or-local-evidence-reference"],
    "confidence": 0.0,
    "uncertainty": ["human-readable uncertainty"]
  },
  "provenance": {
    "collector": "component-id",
    "policy_version": "semver",
    "content_digest": "sha256"
  },
  "proposed_action": "observe|rate-limit|isolate-session|quarantine-object|request-review",
  "approval": "not-required|pending|approved|denied"
}
```

No raw credentials, full browsing history, or unrelated personal content belongs in this event.

## 2. Decision result

```json
{
  "schema": "vortex.decision/0.1",
  "event_id": "uuid",
  "decision": "allow|limit|isolate|quarantine|review",
  "reason_code": "stable-policy-code",
  "policy_id": "signed-policy-id",
  "scope": "exact-resource-scope",
  "expires_at": "RFC3339 timestamp",
  "reversible": true,
  "human_approval_required": true,
  "recovery_plan_ref": "local-plan-reference"
}
```

## 3. Component contracts

| Component | Inputs | Outputs | Limits |
|---|---|---|---|
| VORTEX-SCAN | User-selected files, URLs, or permitted metadata | Findings with evidence and confidence | No silent file-system sweep |
| VORTEX-BEHAVIOR | Scoped process/session events | Anomaly candidates | No intent-only verdict |
| VORTEX-PORT | Local device/service listener metadata | Exposure inventory and policy alerts | Only owned/authorized endpoints; no remote port scanning |
| VORTEX-FLOW | Configured flow metadata | Rate/anomaly signals | No unauthorized content interception |
| VORTEX-SHIELD | Approved session/resource target | Temporary isolation decision | Reversible and time-bounded |
| VORTEX-REPAIR | Verified known-good artifact and approved plan | Staged repair result | No destructive automatic cleanup |
| VORTEX-RULES | Signed rule bundle | Validated policy version | Reject unsigned, expired, or downgraded bundles |
| VORTEX-EXPLAIN | Event and policy references | Human-readable rationale | Must expose uncertainty and evidence gaps |

## 4. State machine

`NEW → OBSERVED → TRIAGED → (ALLOWED | LIMITED | REVIEW_REQUIRED | ISOLATED | QUARANTINED) → VERIFIED → RELEASED`

Any transition that changes user access or system state must include actor, authority, scope, policy version, timestamp, reason, and recovery information. Permanent deletion is not an automated state transition.

## 5. Required test classes

- benign browser and Android traffic;
- known malicious test fixtures in an isolated lab;
- malformed, oversized, and truncated inputs;
- false-positive and ambiguous behavior;
- replay, duplicate, and out-of-order events;
- expired, unsigned, and tampered rules;
- missing permissions and revoked consent;
- offline operation and clock skew;
- quarantine restore and integrity verification;
- audit completeness and privacy minimization.

## 6. Acceptance thresholds

Thresholds must be measured against a declared test corpus and published with sample size, precision, recall, false-positive rate, and uncertainty. No single score may trigger irreversible action.
