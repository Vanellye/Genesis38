import test from 'node:test';
import assert from 'node:assert/strict';
import { createBotFleet } from './bots.mjs';

const envelope = (id, kind = 'observer', extra = {}) => ({
  id, kind, profile: 'gate-c/0.1', languageRevision: 'yoro-live/2026-12', units: 1, ...extra,
});

const handlers = Object.fromEntries(['observer', 'quantum', 'language', 'integrity'].map(kind => [
  kind, async (payload, context) => ({ kind, payload, task: context.task }),
]));

test('routes typed jobs and preserves evolving language revision metadata', async () => {
  const fleet = createBotFleet({ handlers });
  const result = await fleet.submit(envelope('lang-1', 'language', { languageRevision: 'yoro-live/2027-01' }));
  assert.equal(result.kind, 'language');
  assert.equal(result.task.languageRevision, 'yoro-live/2027-01');
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(fleet.snapshot().active, 0);
});

test('rejects unknown kinds and malformed resource envelopes', async () => {
  const fleet = createBotFleet({ handlers });
  await assert.rejects(fleet.submit(envelope('bad', 'mystery')), /unsupported task kind/);
  await assert.rejects(fleet.submit(envelope('too-heavy', 'quantum', { units: 99 })), /invalid task envelope/);
});

test('enforces queue capacity and duplicate identifiers', async () => {
  let release;
  const slowHandlers = { ...handlers, quantum: () => new Promise(resolve => { release = resolve; }) };
  const fleet = createBotFleet({ handlers: slowHandlers, maxQueue: 1 });
  const running = fleet.submit(envelope('q1', 'quantum'));
  await new Promise(resolve => setImmediate(resolve));
  const queued = fleet.submit(envelope('q2', 'quantum'));
  await assert.rejects(fleet.submit(envelope('q3', 'quantum')), /queue capacity exceeded/);
  await assert.rejects(fleet.submit(envelope('q2', 'quantum')), /duplicate task id/);
  release({ done: true });
  await running;
  await new Promise(resolve => setImmediate(resolve));
  release({ done: true });
  await queued;
  fleet.close();
});

test('cancellation signals active quantum work', async () => {
  let observedSignal;
  const slowHandlers = { ...handlers, quantum: (_payload, { signal }) => new Promise(resolve => {
    observedSignal = signal;
    signal.addEventListener('abort', () => resolve('aborted'), { once: true });
  }) };
  const fleet = createBotFleet({ handlers: slowHandlers });
  const work = fleet.submit(envelope('cancel-me', 'quantum'));
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(fleet.cancel('cancel-me'), true);
  assert.equal(await work, 'aborted');
  assert.equal(observedSignal.aborted, true);
  fleet.close();
});

test('close rejects queued work and aborts active work', async () => {
  let release;
  const slowHandlers = { ...handlers, quantum: () => new Promise(resolve => { release = resolve; }) };
  const fleet = createBotFleet({ handlers: slowHandlers, maxQueue: 2 });
  const running = fleet.submit(envelope('active', 'quantum'));
  await new Promise(resolve => setImmediate(resolve));
  const queued = fleet.submit(envelope('queued', 'quantum'));
  fleet.close();
  await assert.rejects(queued, /fleet closed/);
  release('stopped');
  await running;
  assert.equal(fleet.snapshot().closed, true);
});
