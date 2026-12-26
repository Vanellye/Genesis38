import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createGateCServer } from "./server.mjs";
import { sampleBellPair } from "./quantum.mjs";
import { createCheckpoint, restoreCheckpoint } from "./recovery.mjs";

test("health and readiness are distinct", async t => {
  let ready = false;
  const server = createGateCServer({ readiness: () => ready });
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = `http://127.0.0.1:${server.address().port}`;
  assert.equal((await fetch(base + "/healthz")).status, 200);
  assert.equal((await fetch(base + "/readyz")).status, 503);
  ready = true;
  assert.equal((await fetch(base + "/readyz")).status, 200);
});

test("Bell-pair simulator reports only same-basis idealized correlations", () => {
  const result = sampleBellPair(250);
  assert.equal(result.shots, 250);
  assert.equal(result.counts["01"], 0);
  assert.equal(result.counts["10"], 0);
  assert.equal(result.counts["00"] + result.counts["11"], 250);
  assert.equal(result.physical_quantum_hardware, false);
});

test("checkpoint round-trip preserves state and rejects tampering", async t => {
  const dir = await mkdtemp(join(tmpdir(), "gate-c-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const path = join(dir, "checkpoint.json");
  const state = { epoch: 7, mode: "recovery-test" };
  await createCheckpoint(path, state);
  assert.deepEqual(await restoreCheckpoint(path), state);
  const record = JSON.parse(await readFile(path, "utf8"));
  record.payload = record.payload.replace("recovery-test", "tampered");
  await writeFile(path, JSON.stringify(record));
  await assert.rejects(() => restoreCheckpoint(path), /integrity verification failed/);
});
