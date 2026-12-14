'use strict';

// Genesis38 network valuation: eight evidence-based dimensions.
// This is a governance score, not a currency valuation or consciousness measure.
const DIMENSIONS = Object.freeze([
  'capability', 'reliability', 'usefulness', 'interoperability',
  'security', 'governance', 'correction', 'sustainability'
]);
const WEIGHTS = Object.freeze({
  capability: 0.15, reliability: 0.15, usefulness: 0.15, interoperability: 0.10,
  security: 0.15, governance: 0.15, correction: 0.10, sustainability: 0.05
});
const HARD_STOPS = new Set(['coercion', 'deception', 'unauthorized_access', 'uncontained_safety_risk']);

function boundedScore(value, label) {
  if (!Number.isFinite(value) || value < 0 || value > 100) throw new RangeError(label + ' must be 0..100');
  return value;
}

function evaluateNetwork(input) {
  if (!input || typeof input !== 'object') throw new TypeError('assessment object required');
  const scores = input.scores || {};
  const missing = DIMENSIONS.filter(key => !Object.prototype.hasOwnProperty.call(scores, key));
  if (missing.length) throw new Error('missing dimensions: ' + missing.join(', '));
  const normalized = {};
  for (const key of DIMENSIONS) normalized[key] = boundedScore(scores[key], key);
  const incidents = Array.isArray(input.activeEthicalRisks) ? input.activeEthicalRisks : [];
  const blockers = incidents.filter(item => HARD_STOPS.has(item));
  const weightedScore = DIMENSIONS.reduce((sum, key) => sum + normalized[key] * WEIGHTS[key], 0);
  const validatedCorrections = Number.isInteger(input.validatedCorrections) && input.validatedCorrections >= 0
    ? input.validatedCorrections : 0;
  // Correction credit is deliberately modest, capped, and only counts human-validated fixes.
  const correctionBonus = Math.min(5, validatedCorrections) * 0.5;
  const score = blockers.length ? 0 : Math.min(100, weightedScore + correctionBonus);
  return Object.freeze({
    schema: 'genesis38.network-valuation.v1',
    status: blockers.length ? 'HOLD_FOR_HUMAN_REVIEW' : 'ASSESSMENT_ONLY',
    dimensions: normalized, weights: WEIGHTS, weightedScore: Number(weightedScore.toFixed(2)),
    validatedCorrections, correctionBonus: Number(correctionBonus.toFixed(2)),
    score: Number(score.toFixed(2)),
    blockers: blockers.slice(),
    monetaryValuation: null,
    symbolicIdentity: '8⁷⅞¹¹Â|α|²+|β|²=⇄|α|²α, β≠1▦i⊗¡≠ℝ→‖·⟨⟨··⟩α|0⟩+β|1⟩⇄─●─|0⟩⟨0|≠1',
    interpretation: 'A governance-weighted network quality score; not a monetary multiple, proof of consciousness, or authorization to act.'
  });
}

function correctionRecord({ issueId, evidenceRef, correction, regressionTest, humanValidated }) {
  for (const [name, value] of Object.entries({ issueId, evidenceRef, correction, regressionTest })) {
    if (typeof value !== 'string' || !value.trim()) throw new Error(name + ' is required');
  }
  if (humanValidated !== true) throw new Error('correction credit requires explicit human validation');
  return Object.freeze({ schema: 'genesis38.ethical-correction.v1', issueId, evidenceRef, correction, regressionTest,
    humanValidated: true, rewardEligible: true, rewardMeaning: 'bounded governance-score credit only; no money or authority' });
}

if (typeof module !== 'undefined') module.exports = { DIMENSIONS, WEIGHTS, evaluateNetwork, correctionRecord };
