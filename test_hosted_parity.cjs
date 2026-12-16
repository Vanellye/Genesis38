const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, 'creature-atelier');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');

test('hosted companion registry keeps all 38 unique identities', () => {
  const registry = JSON.parse(read('genesis-registry.json'));
  assert.equal(registry.version, 1);
  assert.equal(registry.pets.length, 38);
  assert.equal(new Set(registry.pets.map(p => p.id)).size, 38);
  assert.equal(new Set(registry.pets.map(p => p.seed)).size, 38);
});

test('hosted page loads the three APK-parity modules and the current Quantum Lab', () => {
  const html = read('index.html');
  for (const file of ['care-atelier.js', 'ethicus.js', 'identity-marks.js', 'quantum-simulator.js', 'quantum-orchestrator.js', 'quantum-lab.js']) {
    assert.match(html, new RegExp('src="./' + file.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '"'));
  }
  assert.match(html, /id="dropZone"/);
  assert.match(html, /id="careactions"/);
  assert.doesNotMatch(html, /id="qBroker"|id="qSubmit"/, 'legacy APK broker UI must not replace hosted Nexus bridge');
});

test('service worker caches hosted companion modules', () => {
  const sw = read('service-worker.js');
  for (const file of ['care-atelier.js', 'ethicus.js', 'identity-marks.js']) assert.ok(sw.includes(file));
  assert.match(sw, /genesis38-creature-atelier-v7/);
  assert.ok(sw.includes('quantum-orchestrator.js'));
});

test('chat persistence preserves the separate care ledger', () => {
  assert.match(read('app.js'), /if\(latest\.care\)state\.care=latest\.care/);
});

test('Ethicus remains advisory and human-controlled', () => {
  const ethicus = read('ethicus.js');
  assert.match(ethicus, /advisory only/i);
  assert.match(ethicus, /does not authorize or execute actions/i);
});

test('hosted and Android runtime boundaries are documented', () => {
  const doc = read('ANDROID_HOSTED_BOUNDARIES.md');
  assert.match(doc, /system-wide overlay/i);
  assert.match(doc, /No automatic synchronization/i);
  assert.match(doc, /classical statevector simulator/i);
});

test('quantum-agent council exposes 24 distinct specialist emoji identities', () => {
  const orchestrator = read('quantum-orchestrator.js');
  assert.match(orchestrator, /quantum-inspired-classical/);
  const emojiCount = (orchestrator.match(/:'[^']+'/g) || []).length;
  assert.ok(emojiCount >= 24, 'expected distinct role identity mapping');
  assert.match(read('app.js'), /Quantum-inspired specialist council/);
  assert.match(read('index.html'), /id="agentQuantumStatus"/);
});
