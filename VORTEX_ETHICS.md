# GENESIS VORTEX ETHICS

**Status:** Draft foundation, v0.1.0  
**Scope:** Authorized defensive research, evidence intake, policy decisions, and accountable integration with GENESIS/CANIS.

## Purpose
Vortex is a containment and governance layer, not an autonomous offensive security system. It accepts authorized research material, preserves provenance, routes unreviewed material to quarantine, and records explainable decisions before any permitted downstream use.

## Non-negotiable controls
1. **Authorization first.** Testing requires documented owner permission, exact target scope, allowed methods, and a time window. No permission means no test.
2. **Default deny.** Unknown, malformed, untrusted, or out-of-scope inputs remain quarantined.
3. **No execution on intake.** Imported files, scripts, samples, links, and instructions are data only. Intake never executes them.
4. **Evidence preservation.** Preserve original bytes; record SHA-256, size, and timestamp; never silently rewrite evidence.
5. **Least privilege.** Components receive only the data and actions required for their task.
6. **Human approval.** Scope changes, external testing, release from quarantine, publication, and sensitive actions require human approval.
7. **Privacy by design.** Minimize personal data; redact secrets and identifiers; do not publish private researcher details.
8. **Safe boundaries.** Reject unauthorized access, credential theft, persistence, evasion, destructive actions, coercion, malware deployment, or harm.
9. **Auditability.** Record actor, authorization reference, scope, decision, reason, evidence hashes, policy version, and timestamp. Corrections are new events, never silent edits.
10. **No implied activation.** A commit or local test does not mean a service or deployment is live.

## Intake lifecycle
RECEIVED -> HASHED -> QUARANTINED -> REVIEWED -> (REJECTED | APPROVED_FOR_ANALYSIS)

Approval is narrow and time-bounded. APPROVED_FOR_ANALYSIS does not authorize execution, external testing, publication, or distribution; each needs separate approval.

## Decision vocabulary
- QUARANTINED: received and preserved; no use authorized.
- APPROVED_FOR_ANALYSIS: limited defensive analysis allowed under recorded scope.
- REJECTED: prohibited, unauthorized, unsafe, or outside scope.
- RELEASED: explicitly approved for a named destination and purpose.

## Researcher network
Participation is opt-in. Use a public handle or pseudonym, capability tags, verification status, permitted scopes, contribution references, and review history. Do not collect government IDs, home addresses, passwords, private keys, or unrelated personal data. A profile is not authorization to test a target.

## CANIS / GENESIS integration
Vortex may send policy decisions and provenance records to CANIS through an authenticated, allowlisted adapter. CANIS independently enforces consent, authorization, and action boundaries. A Vortex approval cannot override CANIS consent or expand scope. Keep local loopback services local; do not expose the existing Termux service on port 8876 publicly.

## Operational limits
The companion ingest helper is a local intake utility, not a complete secure evidence platform. Its hash chain is tamper-evident only when independently checked and anchored; it is not a digital signature. Protect the device, backups, and ledger directory. Review stale locks manually.

## Release gate
No production or shared-network activation until schema validation, adversarial input tests, ledger verification, permission review, consent integration tests, privacy review, and human sign-off pass. Never claim a gate passed without a recorded result.
