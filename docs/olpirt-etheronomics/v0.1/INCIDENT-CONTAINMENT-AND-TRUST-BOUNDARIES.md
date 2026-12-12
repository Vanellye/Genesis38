# Incident Containment and Gate-C Security Controls

Status: defensive design committed for review; **not an incident finding and not an activated network control**.

## 1. Incident posture

A reported or suspected compromise is a reason to preserve evidence and reduce exposure, not proof that a user acted maliciously. Do not infer intent, punish accounts, or perform destructive actions from automated suspicion.

Until an incident is verified:
- Preserve the current state and collect timestamped, access-controlled audit evidence.
- Keep the service bound to 127.0.0.1. No TLS listener exists; do not expose this prototype to a LAN or public network.
- Do not deploy, erase, wipe, reflash, or disconnect hardware based on an unverified alert.
- Do not claim that all users, devices, or repositories have been contained by this document.

## 2. Reversible containment sequence

1. **Declare and scope:** record alert source, time window, affected service, identities, credentials, repositories, and evidence confidence. Separate observed indicators from hypotheses.
2. **Protect availability and evidence:** take a consistent, access-controlled snapshot; preserve logs and current configuration; hash exported evidence; record operator and timestamp.
3. **Reduce privileges narrowly:** for a confirmed compromised credential or integration, suspend that credential or token, revoke only the affected session, and issue a replacement through the platform's normal secure flow. Keep unaffected identities available.
4. **Constrain risky inputs:** disable or quarantine the specific untrusted endpoint, parser, adapter, webhook, or navigation action. Apply allowlists, strict schema validation, size/depth/time limits, canonicalization, rate limits, and safe error handling.
5. **Isolate execution:** run untrusted parsers and adapters in a least-privilege sandbox with no ambient secrets, no write access to authority roots, no unrestricted network egress, and bounded CPU/memory/time.
6. **Recover deliberately:** restore from a verified clean snapshot only after review; rotate affected credentials; test rollback and recovery; require a human approval for re-enablement.
7. **Close with evidence:** document scope, impact, controls, tests, residual risk, and approver. A false positive must be reversible without data loss.

## 3. Trust and access model

- Default-deny for new integrations and privileged operations; grant least privilege per identity, service, repository, and operation.
- Use short-lived, scoped credentials where supported. Never put secrets in source, logs, fixtures, prompts, or the Golden Egg manifest.
- Separate read, write, release, key-administration, and recovery roles. Require independent review for high-impact changes.
- Treat navigation inputs, URLs, file paths, plugin payloads, and repository references as untrusted data. Validate against explicit allowlists and reject ambiguous or out-of-scope destinations.
- Keep control-plane administration separate from ordinary runtime identities.
- Do not globally restrict all users merely because one input path is suspect. Quarantine the affected capability and identity after evidence supports it.

## 4. Golden Egg and seed-pit isolation

The Golden Egg and other authority roots are immutable, read-only trust anchors:
- No runtime process, plugin, adapter, browser session, or device receives write permission to the root manifest or its pinned source artifacts.
- Consumers receive verified read-only copies or digest-addressed artifacts.
- A filtered launch pipeline verifies artifact digest, signed provenance, profile/version, policy approval, dependency inventory, and required test attestations before execution.
- Launch each consumer with a narrowly scoped capability token. A failed check blocks that launch only; it does not rewrite or destroy the source.
- Use separate repositories/permissions for source authority, build outputs, and runtime deployment. No automatic path from a runtime process back into the source root.
- “Null-void shield checkpoint” is a policy checkpoint name only, not a cryptographic primitive: it means deny by default unless provenance, policy, signature, and test evidence all validate.

## 5. Ledger integrity and protected audit tail

Do not make the ledger tail invisible. Audit evidence must remain inspectable to authorized reviewers.
- Use canonical records with sequence number, schema version, event digest, and previous-record digest.
- Verify the chain before append and on recovery; fail closed on gaps or mismatches.
- Publish signed checkpoints to an independently administered store and retain monotonic checkpoint history outside the runtime host.
- Alert on truncation, reordering, missing sequence numbers, checkpoint rollback, or divergence.
- A hash chain alone cannot detect restoration of an older valid prefix. Independent witnesses/checkpoints are required.
- Keep evidence access restricted and logged; protect confidentiality without concealing integrity failures.

## 6. Encryption and key custody

No master key or quantum-entangled key scheme is implemented in the current runtime.
- Use established cryptographic libraries and a managed KMS/HSM or supported OS keystore; do not invent cryptographic primitives.
- Use envelope encryption with versioned data-encryption keys and key-encryption keys.
- Back up key material and recovery metadata separately from the database, under separate administrative access and tested recovery procedures.
- If split custody is needed, use a reviewed threshold-secret-sharing implementation with independent custodians. Store shares separately; never log or commit share values.
- “Empty-space” or whitespace encodings may be considered only as a non-security transport/format experiment. They are not encryption, key custody, or evidence of quantum entanglement.
- Record key identifiers and operations, never secret values. Rotate compromised keys and test restoration before relying on backups.

## 7. Gate-C status and non-bypass rule

This document does not pass Gate C. The latest known evidence remains:
- Local Node v22 test suite: 12 passed, 0 failed.
- Independently recomputed registry/settings predicates: 19 of 19 passed.
- Hosted GitHub Actions: failed; usable job logs/artifacts unavailable; cause unconfirmed.
- Gate C therefore remains **BLOCKED** until a passing hosted run for the exact candidate commit, inspectable logs, test summary, schema/runtime review, and human approval are recorded.

No particle/runtime integration, production deployment, remote listener, key provisioning, or database migration is authorized by this design note.

## 8. Acceptance tests before implementation

- Untrusted URL/path/payload inputs cannot escape configured allowlists or sandbox boundaries.
- A compromised integration token can be revoked without disabling unrelated users.
- Runtime identities cannot write Golden Egg or seed-pit source artifacts.
- Altered, unsigned, stale, or unapproved artifacts fail the launch checkpoint.
- Ledger edits, reordering, truncation, tail deletion, and full rollback are detected using independent checkpoints.
- Key backup is independent from database backup and a recovery drill succeeds without exposing key material.
- Every containment action is attributable, scoped, reversible where possible, and approved by an authorized human.
