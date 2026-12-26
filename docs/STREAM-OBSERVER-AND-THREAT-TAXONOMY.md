# Stream Observer, Threat Taxonomy and Snapback

## Stream observer
Known channels: upstream, downstream, round, quiet, quantum, meta, alpha, beta, delta, psi. Unknown channel names are preserved as the `unknown` class and quarantined for review. Every event records a stable content-derived identifier, source attribution, integrity status, and disposition. The observer is passive: it does not execute payloads or infer intent from labels alone.

## Non-binary semantic representation
Do not replace underlying binary storage or cryptographic primitives. Expose a typed semantic envelope:
`G38/<DOMAIN>/<CLASS>/<CONFIDENCE>/<PROVENANCE>/<INTEGRITY>`.
Example: `G38/ALPHA/IDENTITY-ANOMALY/UNSCORED/sensor-A/UNVERIFIED`.
This preserves multi-valued states (unknown, unscored, verified, disputed, quarantined, trusted) without pretending bytes cease to exist.

## Threat domains
- META: metadata and control-plane anomalies.
- ALPHA: initialization and identity anomalies.
- BETA: behavioral and sequence anomalies.
- DELTA: change, drift and integrity anomalies.
- PSI: signal, inference and unexplained-pattern anomalies.

These are defensive detection labels, not claims that a stream is malicious. Every finding carries evidence, provenance, confidence state and a review disposition.

## Snapback
Reversible controls: observe, quarantine, temporary source suspension, and restore from a verified checkpoint. No permanent automatic bans, destructive actions, or blocking based solely on a speculative label. Expiring suspensions and human review reduce false positives and allow rollback.

## Device hardening
These modules are host-side primitives and do not harden an Android handset by themselves. Device rollout must separately verify Android permissions, package signing, network binding, secure storage, update provenance, backup/restore and user-visible consent. No root, accessibility abuse, stealth monitoring, or broad network interception is required.
