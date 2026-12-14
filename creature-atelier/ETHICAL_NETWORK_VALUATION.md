# Genesis38 Ethical Network Valuation

## Purpose
Score network quality using evidence across eight dimensions. This score is a decision aid, not a currency valuation, market capitalization, or claim that software is conscious.

## Eight dimensions
- Capability (15%): verified functions delivered.
- Reliability (15%): uptime, recovery, and reproducible tests.
- Usefulness (15%): demonstrated user outcomes and adoption quality.
- Interoperability (10%): documented, tested interfaces.
- Security (15%): least privilege, integrity, incident containment.
- Governance (15%): evidence, consent, privacy, human oversight, reversibility.
- Correction (10%): defects found, fixed, regression-tested, and independently validated.
- Sustainability (5%): maintainability, resource use, and continuity.

Each dimension is scored 0–100 with evidence references. Missing dimensions are an error; unknown is not silently treated as zero or as a pass.

## Ethical hard stops
Active coercion, deception, unauthorized access, or an uncontained safety risk places the assessment on HOLD_FOR_HUMAN_REVIEW and sets the composite score to zero until reviewed. The score does not decide whether an incident is resolved.

## Rewarding correction
Only explicitly human-validated corrections receive bounded credit: 0.5 points per validated correction, capped at 2.5 points. A correction record requires an issue reference, evidence reference, correction description, regression test, and human validation. Self-reported AI improvements do not earn credit.

Rewards are governance-score credits only. They do not grant money, privileges, permissions, decision authority, or exemption from review. This avoids incentivizing agents to create defects or conceal incidents.

## Symbolic identity
The supplied expression is retained verbatim as a symbolic design identity. It is not a defined numeric formula: its operators, exponent grouping, and variable domains are unspecified. It must not be used as an 8^... financial multiplier until formally defined and validated.

## Use
```js
const { evaluateNetwork } = require('./network-valuation.js');
const result = evaluateNetwork({
  scores: { capability:80, reliability:80, usefulness:80, interoperability:80, security:80, governance:80, correction:80, sustainability:80 },
  validatedCorrections: 2,
  activeEthicalRisks: []
});
```

Output includes an evidence-oriented quality score and a null monetaryValuation. Monetary valuation requires separate market, revenue, cost, ownership, and comparable evidence.

## Ethicus relationship
Ethicus remains an independent advisory reviewer. This valuation module does not override Ethicus, human approval, consent, or existing authorization controls.