import test from "node:test";
import assert from "node:assert/strict";
import { CONTRACT_VERSION, validateEventEnvelope, validateJobDefinition } from "../src/contracts.mjs";

test("job contract normalizes valid event and interval jobs", () => {
  const event = validateJobDefinition({ jobId: "research.job", handler: "research.run", trigger: { type: "event", name: "research.ready" } }, { now: 1_800_000_000_000 });
  assert.equal(event.jobId, "research.job");
  assert.equal(event.timeoutMs, 15_000);
  assert.equal(event.nextRunAt, null);
  const interval = validateJobDefinition({ handler: "sync.run", trigger: { type: "interval", everyMs: 60_000 } }, { now: 1_800_000_000_000 });
  assert.equal(Date.parse(interval.nextRunAt), 1_800_000_060_000);
});

test("job contract rejects unsafe identifiers, unknown fields and invalid bounds", () => {
  const base = { handler: "sync.run", trigger: { type: "event", name: "sync.ready" } };
  assert.throws(() => validateJobDefinition({ ...base, jobId: "../escape" }), /jobId/);
  assert.throws(() => validateJobDefinition({ ...base, shell: "whoami" }), /unsupported property/);
  assert.throws(() => validateJobDefinition({ ...base, trigger: { type: "event", name: "sync.ready", url: "https://example.invalid" } }), /unsupported property/);
  assert.throws(() => validateJobDefinition({ ...base, timeoutMs: 0 }), /timeoutMs/);
  assert.throws(() => validateJobDefinition({ handler: "sync.run", trigger: { type: "interval", everyMs: 10 } }), /interval/);
});

test("event envelope is versioned, bounded and rejects non-object payloads", () => {
  const envelope = validateEventEnvelope("research.ready", { source: "fixture" }, "evt:1");
  assert.equal(envelope.contractVersion, CONTRACT_VERSION);
  assert.deepEqual(envelope.payload, { source: "fixture" });
  assert.throws(() => validateEventEnvelope("research.ready", []), /plain JSON object/);
  assert.throws(() => validateEventEnvelope("research.ready", { data: "x".repeat(70_000) }), /exceeds/);
  assert.throws(() => validateEventEnvelope("Research.Ready", {}), /event name/);
});

test("event payloads cannot smuggle unsupported object types", () => {
  assert.throws(() => validateEventEnvelope("research.ready", new Date()), /plain JSON object/);
});
