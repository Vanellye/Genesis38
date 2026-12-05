const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
global.window = global;
require('./creature-atelier/quantum-orchestrator.js');
const orchestration = global.G38Quantum;
const simulator = require('./creature-atelier/quantum-simulator.js');

test('every specialist role has a distinct emoji identity', () => {
  const roles = orchestration.roles;
  const marks = roles.map(role => orchestration.roleEmoji(role));
  assert.equal(roles.length, 24);
  assert.equal(new Set(marks).size, roles.length);
  assert.ok(marks.every(mark => mark && mark !== '🤖'));
});

test('bounded quantum-inspired plan selects at most four known specialists', () => {
  const plan = orchestration.plan('review quantum release', [
    'Android Engineer', 'Security Engineer', 'QA Test Engineer',
    'Research Analyst', 'Unknown Role', 'DevOps Release Engineer'
  ]);
  assert.equal(plan.mode, 'quantum-inspired-classical');
  assert.equal(plan.selectedSpecialists.length, 4);
  assert.ok(plan.hypothesisPrompt.includes('🔎'));
  assert.match(plan.evidenceLabel, /NOT QUANTUM COMPUTATION/);
});

test('specialist synthesis ranks text and ignores empty or failed responses', () => {
  const ranked = orchestration.synthesize('security privacy consent', [
    {name:'Design', text:'A visual layout is ready.'},
    {name:'Security', text:'Review privacy, consent and secure defaults.'},
    {name:'Unavailable', error:'offline'}
  ]);
  assert.equal(ranked.length, 2);
  assert.equal(ranked[0].name, 'Security');
  assert.ok(ranked[0].score > ranked[1].score);
});

test('companion app passes active circuit context to agents', () => {
  const app = fs.readFileSync('./creature-atelier/app.js', 'utf8');
  const lab = fs.readFileSync('./creature-atelier/quantum-lab.js', 'utf8');
  assert.match(lab, /Genesis38QuantumSession/);
  assert.match(lab, /GenesisQuantum\.toQasm\(qubits,circuit\)/);
  assert.match(app, /quantumSession\.qasm/);
  assert.match(app, /Do not describe this as a hardware result/);
  assert.match(app, /Personality profile/);
});

test('Bell-state circuit is normalized and produces only correlated outcomes', () => {
  const result = simulator.run(2, [
    {name:'H', qubit:0},
    {name:'CX', control:0, target:1}
  ], 4096, 42);
  assert.ok(Math.abs(result.probabilities[0] - 0.5) < 1e-10);
  assert.ok(Math.abs(result.probabilities[3] - 0.5) < 1e-10);
  assert.equal(result.probabilities[1], 0);
  assert.equal(result.probabilities[2], 0);
  assert.equal(Object.values(result.counts).reduce((a,b)=>a+b,0), 4096);
  assert.equal(result.evidence_class, 'simulated');
});
