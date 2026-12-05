# Hosted Genesis38 and Android runtime boundaries

This document defines the parity boundary between the hosted Creature Atelier and the independent Android APK.

## Shared product contract

- Keep the 38 companion identities, stable IDs/seeds, family grouping, specialties, and visual identity aligned.
- Preserve one conversation thread and persona context per companion within each runtime.
- Keep virtual care mechanics clearly identified as companion simulation, not veterinary or real-animal feeding guidance.
- Keep Ethicus advisory-only. It reviews evidence, uncertainty, privacy, consent, safety, reversibility, and human approval; it cannot authorize or execute actions.
- Treat "quantum-inspired" specialist orchestration as classical software reasoning. Do not describe it as quantum computation or quantum speedup.

## Hosted browser capabilities

- Browser-local conversations, care ledger, and imported text files are stored in the browser origin's local storage.
- Supported local file import: TXT, Markdown, CSV, JSON, and LOG; each file is capped at 200 KB and extracted text is capped at 50 KB by the companion app.
- Drag-and-drop file ingestion and drag-to-treat interactions operate inside the page.
- Floating companion tags are draggable within the hosted page only.
- Ethicus uses the configured inference endpoint. In a browser, the endpoint must be reachable and permit the page's origin; no cloud relay is implied.
- Browser storage is isolated by browser profile and origin. No automatic synchronization with the APK or another browser is implemented.

## Native Android-only capabilities

- The Android foreground service can keep a companion tag above other apps after the user grants Android's Display over other apps permission.
- The Android system-wide overlay, permission flow, and native floating chat panel are not available to a hosted web page.
- The APK's document picker and native network bridge remain native Android responsibilities.
- Android's loopback model endpoint points to the phone itself. The APK does not bundle model weights or start a local inference server.

## Quantum boundary

- The hosted Quantum Lab's in-browser simulator remains a classical statevector simulator of ideal circuits.
- Quantinuum Nexus access remains a separate, optional bridge flow. The browser does not store Nexus credentials.
- Preserve the hosted branch's guarded hardware opt-in and per-job approval flow. Do not replace it with the older APK branch's broker form or weaker submission path.
- No hardware execution is implied by simulator output or by the presence of the Nexus connection panel.

## Data and consent

- Do not silently upload browser or APK conversations, imported files, care events, or local model prompts.
- Cross-runtime sync requires a separately designed, explicit-consent protocol with authentication, export controls, and a clear deletion model.
- Keep Android build files, native service code, manifest permissions, and APK release workflow independent from hosted HTML/CSS/JavaScript deployment.
