import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createServer } from 'node:net';

async function freePort() {
  const server = createServer();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  return port;
}

test('HTTP API protects writes and executes an authorized event workflow', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'olpirt-http-'));
  const port = await freePort();
  const token = randomBytes(32).toString('hex');
  const child = spawn(process.execPath, ['src/server.mjs'], { cwd: new URL('..', import.meta.url), env: { ...process.env, PORT: String(port), OLPIRT_API_TOKEN: token, OLPIRT_LEDGER_PATH: join(dir, 'events.jsonl') }, stdio: 'ignore' });
  const base = `http://127.0.0.1:${port}`;
  t.after(async () => {
    if (child.exitCode === null) { child.kill('SIGTERM'); await new Promise(resolve => child.once('exit', resolve)); }
    await rm(dir, { recursive: true, force: true });
  });
  let ready = false;
  for (let i = 0; i < 50; i++) {
    try { const response = await fetch(`${base}/health`); if (response.ok) { ready = true; break; } } catch {}
    await new Promise(resolve => setTimeout(resolve, 50));
  }
  assert.equal(ready, true, 'server should become healthy');
  assert.equal((await fetch(`${base}/v1/jobs`)).status, 401);
  const headers = { authorization: `Bearer ${token}`, 'content-type': 'application/json' };
  const created = await fetch(`${base}/v1/jobs`, { method: 'POST', headers, body: JSON.stringify({ jobId: 'http.echo', handler: 'payload.echo', trigger: { type: 'event', name: 'http.ready' } }) });
  assert.equal(created.status, 201);
  const queued = await fetch(`${base}/v1/events/http.ready`, { method: 'POST', headers: { ...headers, 'idempotency-key': 'http-event-1' }, body: JSON.stringify({ value: 42 }) });
  assert.equal(queued.status, 202);
  const drained = await fetch(`${base}/v1/drain`, { method: 'POST', headers });
  const payload = await drained.json();
  assert.equal(drained.status, 200);
  assert.equal(payload.instances[0].status, 'SUCCEEDED');
  assert.equal(payload.instances[0].output.payload.value, 42);
});
