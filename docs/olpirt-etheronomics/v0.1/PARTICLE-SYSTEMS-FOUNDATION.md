# OLPIRT Particle Systems — Foundation v0.1

Status: design foundation; implementation and physics validation are not claimed.
Branch: feature/vortex-ethics-foundation-20261212

## Purpose

Establish three interoperable but non-conflated tracks:

1. A factual scientific reference model for elementary particles and interactions.
2. A browser-based OLPIRT particle-field visualization.
3. A symbolic information-particle model that delegates byte encoding to versioned Ɣơ/OG codecs.

The word "particle" has three different meanings in this project. Interfaces, schemas, and documentation MUST label the track explicitly.

## Track A — Fundamental-particle reference

Use the Standard Model as the baseline reference, not an invented ether theory.

- Matter fermions: six quark flavours and six leptons, grouped into three generations.
- Bosons: photon, gluons, W and Z bosons, and the Higgs boson.
- The Standard Model describes electromagnetic, weak, and strong interactions.
- Gravity is a fundamental interaction but is not included in the Standard Model.
- Antiparticles and particle properties must be represented from sourced reference data, not guessed.
- Distinguish experimentally established observations, model descriptions, approximations, and open questions.

Initial data model fields:
`id`, `display_name`, `symbol`, `family`, `generation`, `spin`, `electric_charge`, `interaction_tags`, `source_uri`, `source_checked_at`, `confidence_note`.

Unknown or non-applicable values remain null; never invent numeric values. Keep units explicit. This is an educational reference layer, not a particle-physics simulator.

## Track B — OLPIRT Ether particle field

Create a responsive, accessible canvas/WebGL-ready visualization with a deterministic fallback renderer.

- The visual field is an artistic simulation; it MUST NOT claim to depict a measured physical ether, literal quantum vacuum, or real particle trajectories.
- Every scene exposes its mode: `illustrative`, `data-driven`, or `experimental`.
- Only `data-driven` scenes may bind to sourced datasets; show source, timestamp, units, and limitations.
- Motion is generated from a seeded, reproducible simulation. Record seed, parameters, and version so a scene can be reproduced.
- Use bounded particle counts, frame-time budgets, reduced-motion support, pause/stop controls, keyboard navigation, contrast-safe labels, and a non-WebGL fallback.
- No background network calls, tracking, hidden camera/microphone access, or device sensor access.
- Provide a static accessible summary of the scene and its controls.

Initial visual primitives: node, field-line, interaction-link, cluster, emission-trail. These are visual metaphors, not particle identities.

## Track C — Symbolic information particles

A symbolic particle is a typed, versioned information unit, not a physical particle.

- Preserve OG/0 and Ɣơ/2 byte mappings and fixtures exactly.
- Keep Ɣơ/1 unresolved until its original source and golden fixtures are recovered and verified.
- Never infer or silently substitute a codec from visual similarity.
- Each symbolic unit carries `format_id`, `format_version`, `payload_kind`, `byte_length`, `integrity_digest`, and provenance.
- Codec adapters own encoding/decoding. The particle model owns framing, metadata, validation, and transport.
- UTF-8 is an explicit text-to-byte boundary; it is not itself a Ɣơ/OG codec.
- Any encryption is a separate, explicitly versioned security envelope with independently managed keys. Encoding and encryption must not be conflated.

## Interoperability contract

A shared envelope may reference any one track using a discriminated `track` field:
- `science-reference`
- `visual-simulation`
- `symbolic-data`

The envelope does not translate between domains automatically. Cross-track adapters must be explicit, reversible where applicable, versioned, and tested. A scientific particle record may be visualized, but a visualization node is not evidence of a physical particle. Symbolic data may be visualized, but glyphs are not scientific entities.

## Verification gates

1. Schema validation rejects unknown track values and missing required provenance.
2. Scientific catalogue entries cite an authoritative source and preserve units.
3. Visualization scenes reproduce from the same seed and parameters.
4. Reduced-motion and fallback paths pass accessibility checks.
5. Symbolic tests prove byte-for-byte round trips for existing OG/0 and Ɣơ/2 fixtures.
6. Ɣơ/1 tests remain blocked until authentic historical source and fixtures are recovered.
7. No existing main branch, codec profile, or production website is modified by this foundation document.

## Initial authoritative references

- CERN, The Standard Model: https://home.web.cern.ch/science/physics/standard-model/
- US Department of Energy, Standard Model of Particle Physics: https://www.energy.gov/science/doe-explainsthe-standard-model-particle-physics
- CERN, Subatomic particles: https://home.cern/science/physics/subatomic-particles/
- Unicode Consortium, UTF-8 FAQ: https://www.unicode.org/faq/utf_bom.html
- IETF RFC 3629, UTF-8: https://www.rfc-editor.org/rfc/rfc3629

## Non-goals

This foundation does not claim a physical ether, create new fundamental-particle discoveries, simulate quantum field theory, certify experimental measurements, alter physical reality, or make encryption a substitute for access control and key management.
