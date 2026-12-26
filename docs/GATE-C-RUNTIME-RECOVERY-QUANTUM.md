# Gate C Runtime, Recovery and Quantum Research

## Runtime
The package-free Node.js runtime binds to 127.0.0.1:8080 by default. `/healthz` reports process liveness; `/readyz` reports dependency readiness. External binding is rejected unless explicitly enabled with `ALLOW_EXTERNAL_BIND=1`.

## Recovery
The recovery module writes versioned JSON checkpoints through a temporary file and atomic rename, records a SHA-256 digest, and verifies integrity before restore. This is a local integrity check, not authenticated storage or protection against an attacker who can rewrite both payload and digest. Production use requires keyed authentication, access controls, backup rotation and restore drills.

## Quantum research boundary
The Bell-pair endpoint is a classical correlated sampler for software-interface and statistical test development. It does not implement a quantum state-vector engine, physical entanglement, hardware access, or a Bell test. A future quantum simulator must model complex amplitudes, unitary gates, measurement, noise, and independently validated statistical behavior. Hardware adapters remain disabled and separately gated.

## Verification
Run `node --test runtime/gate-c/runtime.test.mjs` with Node.js 22 or later. CI results are contract/runtime evidence only; local-device execution and production recovery drills remain separate acceptance items.
