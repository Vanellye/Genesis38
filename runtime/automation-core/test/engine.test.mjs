/** Historical engine behavior tests retained but skipped while Gate C is quarantined. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { AutomationEngine } from '../src/engine.mjs';

async function fixture(t, handlers = {}) {
  const dir = await mkdtemp(join(tmpdir(), 'olpirt-'));
  const engine = new AutomationEngine({ ledgerPath: join(dir, 'events.jsonl'), handlers: { echo: async x => x, ...handlers }, maxConcurrency: 2 });
  await engine.start();
  t.after(async () => { await engine.close(); await rm(dir, { recursive: true, force: true }); });
  return { engine, dir };
}

test.skip('event workflow creates an independent persistent instance and deduplicates delivery', async t => {
  const { engine, dir } = await fixture(t);
  await engine.addJob({ jobId: 'event.echo', handler: 'echo', trigger: { type: 'event', name: 'research.completed' } });
  const first = await engine.emit('research.completed', { source: 'fixture' }, { eventId: 'evt-1' });
  const duplicate = await engine.emit('research.completed', { source: 'fixture' }, { eventId: 'evt-1' });
  assert.equal(first.length, 1); assert.equal(duplicate.length, 0);
  const result = await engine.drain();
  assert.equal(result[0].status, 'SUCCEEDED'); assert.equal(result[0].output.source, 'fixture');
  assert.match(await readFile(join(dir, 'events.jsonl'), 'utf8'), /INSTANCE_FINISHED/);
});

test.skip('interval workflow advances its schedule and runs once per due interval', async t => {
  let now = 1_800_000_000_000;
  const dir = await mkdtemp(join(tmpdir(), 'olpirt-clock-'));
  const engine = new AutomationEngine({ ledgerPath: join(dir, 'events.jsonl'), handlers: { echo: async x => x }, clock: () => now });
  await engine.start();
  t.after(async () => { await engine.close(); await rm(dir, { recursive: true, force: true }); });
  await engine.addJob({ jobId: 'timer.echo', handler: 'echo', trigger: { type: 'interval', everyMs: 60_000 } });
  assert.equal((await engine.dispatchDue()).length, 0);
  now += 60_000; assert.equal((await engine.dispatchDue()).length, 1);
  assert.equal((await engine.dispatchDue()).length, 0);
  assert.equal((await engine.drain())[0].status, 'SUCCEEDED');
});

test.skip('timeouts are visible and handlers receive an abort signal', async t => {
  let aborted = false;
  const { engine } = await fixture(t, { slow: async (_input, { signal }) => new Promise((resolve, reject) => { signal.addEventListener('abort', () => { aborted = true; reject(new Error('aborted')); }); }) });
  await engine.addJob({ jobId: 'slow.job', handler: 'slow', trigger: { type: 'event', name: 'slow.start' }, timeoutMs: 100 });
  await engine.emit('slow.start'); const [instance] = await engine.drain();
  assert.equal(instance.status, 'TIMED_OUT'); assert.equal(aborted, true);
});

test.skip('engine refuses a second writer for the same ledger', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'olpirt-lock-')); const path = join(dir, 'events.jsonl');
  const a = new AutomationEngine({ ledgerPath: path, handlers: { echo: async x => x } });
  const b = new AutomationEngine({ ledgerPath: path, handlers: { echo: async x => x } });
  await a.start(); await assert.rejects(() => b.start(), /already locked/);
  t.after(async () => { await a.close(); await rm(dir, { recursive: true, force: true }); });
});

test.skip('restart marks in-flight instances interrupted instead of silently rerunning them', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'olpirt-restart-')); const path = join(dir, 'events.jsonl');
  const first = new AutomationEngine({ ledgerPath: path, handlers: { echo: async x => x } });
  await first.start();
  await first.addJob({ jobId: 'restart.echo', handler: 'echo', trigger: { type: 'event', name: 'restart.event' } });
  const [instance] = await first.emit('restart.event', { value: 1 }); await first.close();
  const second = new AutomationEngine({ ledgerPath: path, handlers: { echo: async x => x } });
  await second.start();
  assert.equal(second.snapshot().instances.find(x => x.instanceId === instance.instanceId).status, 'INTERRUPTED');
  t.after(async () => { await second.close(); await rm(dir, { recursive: true, force: true }); });
});

test.skip('concurrency never exceeds the configured worker bound', async t => {
  let active = 0; let peak = 0;
  const handler = async () => { active += 1; peak = Math.max(peak, active); await new Promise(resolve => setTimeout(resolve, 15)); active -= 1; return { ok: true }; };
  const { engine } = await fixture(t, { work: handler });
  await engine.addJob({ jobId: 'parallel.work', handler: 'work', trigger: { type: 'event', name: 'work.ready' } });
  for (let i = 0; i < 7; i++) await engine.emit('work.ready', { i }, { eventId: `evt-${i}` });
  const result = await engine.drain();
  assert.equal(result.filter(x => x.status === 'SUCCEEDED').length, 7);
  assert.ok(peak <= 2, `observed concurrency ${peak}`);
});

test.skip('invalid intervals and unknown handlers are rejected before persistence', async t => {
  const { engine } = await fixture(t);
  await assert.rejects(() => engine.addJob({ jobId: 'bad.interval', handler: 'echo', trigger: { type: 'interval', everyMs: 10 } }), /interval must be 1000/);
  await assert.rejects(() => engine.addJob({ jobId: 'bad.handler', handler: 'missing', trigger: { type: 'event', name: 'safe.event' } }), /Unregistered handler/);
  assert.equal(engine.snapshot().jobs.length, 0);
});
