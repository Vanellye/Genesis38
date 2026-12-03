# CANIS Local + Cloud AI Architecture

## Goal
Make CANIS useful as a local-first companion intelligence system with optional cloud capacity and independently managed specialist sub-AI platforms. The Genesis38 companion interface must remain available when any AI runtime is offline.

## Runtime topology

```text
Genesis38 / ERIA clients
        |
   Companion SDK
        |
  CANIS Session Gateway
   /       |        \
Local    Policy    Cloud
Router   & Consent Router
  |                  |
Local model       Cloud model
adapters          adapters
  |                  |
Specialist sub-AI platforms (same capability contract)
  - Companion & care
  - Knowledge / retrieval
  - Creative / music / visual
  - Coding / engineering
  - Research / sequencing
  - Device actions (permission-gated)
```

## Operating modes
- **Local-first:** local runtime handles pet state, care rules, lightweight intent, and cached knowledge without network access.
- **Cloud-assisted:** explicit user preference permits eligible tasks to be routed to a cloud model. The request is minimized and sensitive data is excluded by default.
- **Hybrid:** local planner chooses a specialist; the specialist can run locally or in the cloud according to policy, availability, latency, and user consent.
- **Offline fallback:** deterministic companion care and UI continue when both model runtimes are unavailable.

## Specialist sub-AI contract
Every sub-platform registers:
- stable capability ID and version;
- supported input/output schema;
- local/cloud execution support;
- permissions and data classes required;
- timeout, cancellation, and resource budget;
- health status and readiness;
- provenance and confidence metadata.

The orchestrator invokes specialists through a typed request envelope. Specialists cannot grant themselves permissions, access unrelated specialists' state, or silently change execution location.

## Routing and governance
1. Classify the task and data sensitivity.
2. Check user policy and required permissions.
3. Prefer local execution when capability and quality thresholds are met.
4. Ask consent before sending personal or sensitive context to cloud services.
5. Apply timeout, cancellation, retry with bounded exponential backoff, and circuit breakers.
6. Fall back to local deterministic behavior when remote services fail.
7. Record a local audit event with capability, execution mode, duration, result status, and provenance; never log secrets or raw private content by default.

## CANIS bridge reliability
The Android companion UI and pet state are separate from the CANIS process. Use an IPC boundary (Binder/service or local socket) with versioned messages, heartbeat, health endpoint, request IDs, bounded payloads, and process restart policy. A crashed bridge must not crash Genesis38, the overlay, or the local care engine.

## Security and user control
- No secret keys in source, logs, or chat.
- Cloud mode is opt-in and visibly indicated.
- Local mode remains available without account sign-in.
- Device actions require per-capability permission and confirmation.
- Provide pause, stop, clear local history, and revoke cloud consent controls.
- Specialist platforms run least-privilege and cannot access raw keyboard input, microphone, location, or contacts unless the user explicitly enables a feature requiring it.

## Implementation phases
1. Define the capability registry, request envelope, local deterministic runtime, and health contract.
2. Add Android IPC isolation and bridge crash/restart tests.
3. Add one local model adapter with resource limits and model-download integrity checks.
4. Add a cloud provider adapter behind consent, redaction, and secret management.
5. Register specialist sub-AI platforms incrementally, starting with companion care and knowledge retrieval.
6. Add end-to-end tests for offline mode, cloud opt-out, cancellation, timeouts, process death, and data isolation.

## Current implementation status
The Genesis38 web companion studio and Android floating-overlay prototype are committed on the feature branch. The native Android build currently has a compile error being repaired. The local/cloud AI orchestration described here is an architecture target, not a claim that model runtimes or cloud providers are already connected.
