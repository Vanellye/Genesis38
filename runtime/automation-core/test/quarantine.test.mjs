import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { GATE_C_QUARANTINE, assertGateCOperational } from '../src/gate-c-quarantine.mjs';
import { AutomationEngine } from '../src/engine.mjs';

test('Gate C quarantine is immutable and denies all network surfaces', () => {
  assert.equal(GATE_C_QUARANTINE.frozen, true);
  assert.equal(GATE_C_QUARANTINE.mode, 'DENY_ALL_NETWORK_OPERATIONS');
  assert.ok(GATE_C_QUARANTINE.blockedSurfaces.includes('all-handshake-routes'));
  assert.ok(GATE_C_QUARANTINE.blockedSurfaces.includes('gateway-ingress-egress'));
  assert.ok(Object.isFrozen(GATE_C_QUARANTINE));
  assert.throws(() => assertGateCOperational('test route'), error => error.code === 'GATE_C_QUARANTINED');
});

test('HTTP entrypoint checks quarantine before any listener can start', async () => {
  const source = await readFile(new URL('../src/server.mjs', import.meta.url), 'utf8');
  const guard = source.indexOf("assertGateCOperational('automation-core HTTP server startup')");
  const listen = source.indexOf('server.listen(');
  assert.ok(guard >= 0);
  assert.ok(listen > guard);
});

test('Gate C engine construction is disabled, not just its HTTP routes', () => {
  assert.throws(() => new AutomationEngine({ ledgerPath: './must-not-create.jsonl' }), error => error.code === 'GATE_C_QUARANTINED');
});
