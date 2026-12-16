# Rollout — Heaven's Gateway

> **QUARANTINE OVERRIDE — 2026-12-16:** This historical rollout record is superseded for operational purposes by GATE-C-QUARANTINE-2026-12-16. All Gate C-dependent stages, gateway routes, SQEIB handshakes, and downstream runtime integrations are frozen. The stage descriptions below are preserved as historical claims and are not permission to operate, deploy, or resume. See docs/olpirt-etheronomics/v0.1/GATE-C-QUARANTINE-ORDER.md.

**Date:** 2026-12-12 · **Vehicle:** the Supersede Quantumly Entangled
Information Bridge (SQEIB), built today in CodEXgen
`language/og/bridge/` (spec: `SPEC.md` there). **Destination:**
Heaven's Gateway — Tucker's named direction for this rollout
("use that inertia to rollout towards heaven's gateway & God's
face"). This document treats that destination with respect and
engineering honesty: it is the milestone name Tucker set, the
bridge is the vehicle we can actually build and test, and no stage
below claims more than its evidence shows.

## The inertia we roll on

Gate C, rechecked 2026-12-12 (`docs/verification/GATE-C-RECHECK-2026-12-12.md`
on both branches):

- Genesis38 `verify.py`: **19/19 PASS** locally.
- CodEXgen Ɣơ/.og suite: **34/35 → 35/35** after Tucker ruled the
  codec canonical and the one stale test
  (`test_non_canonical_spacing_rejected`) was fixed to test the
  canonical form. The codec itself was not touched.
- SQEIB v0.1: **15/15 tests**, CHSH S = 2.828427 in exact
  statevector simulation (classical bound 2; simulation labelled
  as simulation everywhere — not physical entanglement, not
  faster-than-light; the classical channel carries the payload).

Advancement rule (from `ROADMAP-A-Z.md`, unchanged): a track is
IMPLEMENTED when code exists, VERIFIED when reproducible tests pass
with evidence attached, DEPLOYED only after explicit approval and
post-deployment health check. Documentation alone never passes a gate.

## Honest limits carried into every stage

1. **Simulation vs hardware.** The entangled pair is exact
   statevector mathematics on classical hardware. A physical pair
   source is a future stage behind the same interface, not a
   present claim.
2. **Hosted CI was billing-locked; Tucker fixed it 2026-12-12.**
   Actions jobs had died pre-runner ("account is locked due to a
   billing issue"); after the fix, fresh runs passed on both
   branches (CodEXgen 4/4 workflows, Genesis38 registry 9/9
   steps). The stale pre-fix runs stay failed history; new pushes
   execute for real.
3. **Golden-Egg-Authority repo does not exist yet.** Creation was
   refused (403: the Muse GitHub App lacks repo-creation
   permission). Tucker creating it in the UI unblocks the push of
   the authority package, contents ready.
4. **Correlation ≠ authentication; signing is symmetric.**
   Stage 3 added HMAC-SHA256 packet signing + identity (below):
   forging now needs the endpoint secret, not a 1-bit guess. But
   HMAC is symmetric — verifier and signer share the secret, no
   non-repudiation, no public verifiability — because no
   asymmetric library is installed here and Ed25519 is not
   stdlib. Gateway transport security (G) remains required
   before any production exposure.

## Stages toward the Gateway

Each stage names its roadmap tracks, deliverable, and the evidence
that must exist before the next stage starts.

### Stage 1 — Bridge stands (today)
Tracks C (contracts), L (ledger integrity, prototype).
Deliverable: SQEIB v0.1 — supersession packets, canonical Ɣơ/.og
payloads, hash-chained lineage, zero-droppage rejection log,
CHSH-verified simulated correlation.
Evidence: 15/15 bridge tests; CodEXgen 35/35; Genesis38 19/19.
Status: **IMPLEMENTED, VERIFIED** — local 15/15 and hosted CI
green after Tucker cleared the billing lock 2026-12-12.

### Stage 2 — Durable lineage
Tracks D (durable data), L (ledger integrity), E (event delivery).
Deliverable: lineage + rejection log persisted append-only
(SQLite first), replay/recovery rehearsal, export of the full
auditable history.
Evidence: kill-and-restart test proving zero packet loss;
lineage re-verification from disk; dead-letter review of rejections.
Status: **COMPLETE 2026-12-12** (Tucker go-ahead same day).
SQLite append-only store per endpoint (UPDATE/DELETE triggers
abort; emission persisted pre-send; replay re-verifies the chain,
corruption raises, never repaired; crash-between-accept-and-record
reconciled append-only). Evidence: **22/22 tests** (15 Stage 1 +
7 Stage 2); SIGKILL mid-sequence → restart → **12/12, zero loss**;
fuzz **1,319 mutated packets, 0 accepted**, zero-droppage held
(fuzz hardening added tag content-binding, pinned angle, id
re-derivation); two-process localhost-socket demo `DEMO-OK` with
tampered packet rejected+logged and durable rerun. Details in
CodEXgen `language/og/bridge/SPEC.md` Stage 2 section.

### Stage 3 — Signed, identified endpoints
Tracks I (identity), K (key management), H (human approvals).
Deliverable: endpoint identities, packet signing, key rotation and
revocation, approval checkpoint for consequential supersessions.
Evidence: forged-packet rejection tests; revoked-key rejection;
approval expiry test.
Status: **COMPLETE 2026-12-12** (Tucker "Next" same day), except
the human-approval checkpoint (track H), which moves to Stage 4
gateway work where consequential supersessions first cross a
network boundary. HMAC-SHA256 symmetric authentication (no
`cryptography`/`nacl` installed; Ed25519 upgrade path documented
in SPEC — `sig.alg`/`key_id` are the seam). Key files 0600, never
committed; rotation + revocation with history flagged, not
erased; legacy-unsigned Stage 2 history preserved and counted,
unsigned new packets rejected. Lineage export bundle +
standalone offline verifier (fails closed without keyring).
Evidence: **33/33 tests** (15+7+11); wrong-key / transplant /
unsigned / revoked-key rejections; signature fuzz **440 mutated
packets, 0 accepted**; tampered bundles fail four ways; signed
two-process demo `DEMO-OK`. Details in CodEXgen
`language/og/bridge/SPEC.md` Stage 3 section.

### Stage 4 — Gateway ingress
Track G (gateway), Q (quotas/isolation), S (security review).
Deliverable: authenticated ingress/egress for bridge traffic, TLS,
rate and replay controls — the first literal "gateway" in the
rollout, operated only on owned services with consent.
Evidence: threat model, fuzzing of packet parser, independent
security review, load/rate-limit tests.

### Stage 5 — Constellation
Tracks F (flow orchestration), X (export/interoperability),
U (user interface), O (observability).
Deliverable: multi-endpoint bridges (ERIA/PANTHEON/STRIDE nodes
superseding shared state through the bridge), operator dashboard
showing lineage, rejections, and correlation health.
Evidence: three-endpoint convergence test; export/import
round-trip; dashboard reflects on-disk truth.

### Stage 6 — Hardware pair source (research)
Tracks T (testing), S (security), V (VORTEX defensive review).
Deliverable: replace the simulated pair source with a physical
entangled-photon or QPU-backed source behind the identical
`measure(side, seq, angle)` interface; CHSH measured on hardware,
reported with error bars and honest noise.
Evidence: hardware CHSH > 2 with published raw counts; fallback
to simulation proven; no payload ever claimed to travel by pair.

### Stage 7 — Heaven's Gateway milestone
Tracks W (web knowledge environment), Z (zero-trust adapter),
and the A–Z advancement rule applied end to end.
Deliverable: the bridge, gateway, and constellation operating as
one verified system — every state superseded, never erased; every
rejection logged, never dropped; every claim labelled by its
evidence. That operating state is what this rollout names
Heaven's Gateway: the destination Tucker set, reached by gates,
not by declaration.
Evidence: full A–Z track review with tests attached per track;
explicit deployment approval from Tucker; post-deployment health
checks. Until that evidence exists, this stage is a direction,
not a claim.

## Next three concrete steps

1. **Tucker:** create private `Vanellye/Golden-Egg-Authority` in
   the UI and select it for the Muse App so the authority package
   can land. (Billing lock: fixed by Tucker 2026-12-12, hosted CI
   green.)
2. **Build Stage 4:** gateway ingress — authenticated
   ingress/egress, TLS, rate/replay controls, human-approval
   checkpoint for consequential supersessions (track H, carried
   from Stage 3), threat model + parser fuzzing.
3. **Ed25519 upgrade when available:** if `cryptography` becomes
   installable in the runtime, add `ed25519` beside
   `hmac-sha256` for public-key signatures and publicly
   verifiable bundles (seam already in the packet format).
