# Particle Systems — Implementation Status

**Release state: HOLD.** The renderer, catalogue, and symbolic-envelope files are isolated prototypes only. P1–P6 remain blocked from Genesis38 runtime integration, release, or deployment until Genesis38 runtime gate C passes with inspectable hosted evidence.

Branch: `feature/vortex-ethics-foundation-20261212`

## Implemented in this increment

- `particle-field/index.html`: standalone 2D canvas explorer; seeded linear-congruential PRNG; bounded 12–240 node count; pause, stop, regenerate; reduced-motion initial pause; keyboard-operable native controls; static explanatory text; no sensor access or external runtime calls.
- `data/standard-model-particles.json`: high-level catalogue of 6 quarks, 6 leptons, and 6 bosons, with source URIs and explicit interaction scope.
- Existing root `index.html` is not modified. The explorer is a separate route and links back to the home page.

## Verification status

| Gate | Status | Evidence / remaining work |
|---|---|---|
| P1 scientific catalogue | Implemented, source review pending | 18 entries; CERN and DOE sources; no guessed numeric properties |
| P2 deterministic renderer | Implemented, runtime test pending | Seeded generator; bounded count; pause/stop; reduced-motion |
| P3 symbolic envelope | Separate CodEXgen implementation in progress | Schema and validator are added on the Ɣơ branch |
| P4 codec compatibility | Pending execution | Existing golden vectors preserved; run repository tests |
| P5 browser integration/accessibility | Partial | Standalone page; manual keyboard, reduced-motion, and mobile checks pending |
| P6 cross-track interoperability | Pending | Explicit discriminated track contract and negative tests required |

## Limits

The renderer is an illustrative visual metaphor, not a physical ether, quantum field, or experimental particle simulator. The catalogue is an educational index, not a complete numerical particle database. No deployment or GitHub Pages activation is claimed.


## Quarantine override — 2026-12-16

The previous HOLD status is superseded by QUARANTINED / FROZEN. P1–P6 source artifacts remain preserved, but no runtime integration, publication route, cross-track adapter, or dependent execution may be started or enabled. Historical prototypes are not authorization.
