# Genesis38 Quantum Lab

## Implemented capabilities

- Browser-local statevector simulation for 1–8 qubits.
- H, X, Y, Z, S, T, RX, RY, RZ, CX/CNOT, CZ and SWAP gates.
- Measurement sampling with configurable shot count and deterministic seed.
- Circuit-to-OpenQASM 2.0 export.
- Optional local-only Quantinuum Nexus bridge using the supported qnexus Python client and pytket QASM importer.
- Hardware requests require server-side opt-in and explicit per-job approval.

The browser simulator is a classical numerical simulation of an ideal quantum circuit. It is not quantum hardware, does not model device noise, and is not a substitute for a cloud emulator or hardware run.

## Local simulation

Open Genesis38, go to Quantum Lab, add gates, choose qubits and shots, and select Run local simulation. Results are labeled SIMULATED.

## Quantinuum Nexus connection

Nexus is accessed through Quantinuum's qnexus Python client. The bridge binds only to 127.0.0.1 and does not accept credentials in the browser or save them in Genesis38.

Install in a dedicated Python environment:

    python -m pip install qnexus pytket

Set the device name from devices available in the user's Nexus account and start with an emulator configuration:

    GENESIS38_NEXUS_DEVICE=H2-1LE GENESIS38_BACKEND_CLASS=emulator python quantum_bridge.py

Then enter http://127.0.0.1:8765 in the bridge field. The Nexus client performs its supported authentication flow. Account access, available device names, quotas and project permissions are controlled by Quantinuum.

For hardware, use a separate configuration: set an actual hardware device name supported by the account, set GENESIS38_BACKEND_CLASS=hardware, and explicitly set GENESIS38_ALLOW_HARDWARE=1. The page also requires the hardware approval checkbox and a second confirmation for every hardware request. Hardware execution may consume quota or incur charges. Hardware is disabled by default.

## Evidence classes

- simulated: local statevector simulation in the browser.
- provider-emulator-result: result returned by a Quantinuum Nexus emulator.
- hardware-result: result returned by configured Quantinuum hardware after explicit approval.

No provider result is claimed until a real bridge call returns a result. No hardware run is claimed until a real hardware job completes and returns results.

## Official references

- https://docs.quantinuum.com/nexus/
- https://docs.quantinuum.com/nexus/trainings/getting_started.html
- https://docs.quantinuum.com/nexus/trainings/notebooks/basics/jobs_results.html
- https://github.com/Quantinuum/qnexus

## Quantum-inspired specialist orchestration

The Creature Atelier has 24 distinct engineering and creative specialist subagents. Each specialist has a stable, role-specific emoji identity in the roster and in collaboration responses. The selected creature remains the primary agent; enabling "Collaborate on next message" adds up to four selected specialists in a bounded parallel review.

The `quantum-orchestrator.js` module contributes a transparent classical planning layer:
- Four labeled review hypotheses: evidence, implementation/design, risk, and alternatives.
- Specialist responses are gathered in parallel and ranked by a simple lexical relevance heuristic.
- The selected role names and result count are shown in the conversation/status area.
- The orchestration is classical software logic. It does not use superposition, quantum hardware, quantum speedup, or a quantum provider job.

The local statevector simulator remains a separate, genuine circuit simulator in classical software. It can be used independently to build and sample ideal circuits. The optional Quantinuum Nexus bridge is a third, separate path and requires a user-operated broker. No agent response is a hardware measurement or provider result.
