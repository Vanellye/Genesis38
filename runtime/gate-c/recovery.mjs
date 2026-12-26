import { createHash } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname } from "node:path";

const digest = value => createHash("sha256").update(value).digest("hex");

export async function createCheckpoint(path, state) {
  const payload = JSON.stringify({ schema: 1, state });
  const record = JSON.stringify({ payload, sha256: digest(payload) }, null, 2) + "\n";
  await mkdir(dirname(path), { recursive: true });
  const temp = path + ".tmp";
  await writeFile(temp, record, { mode: 0o600 });
  await rename(temp, path);
  return { path, sha256: digest(payload) };
}

export async function restoreCheckpoint(path) {
  const record = JSON.parse(await readFile(path, "utf8"));
  if (typeof record.payload !== "string" || digest(record.payload) !== record.sha256) {
    throw new Error("checkpoint integrity verification failed");
  }
  const decoded = JSON.parse(record.payload);
  if (decoded.schema !== 1 || !Object.hasOwn(decoded, "state")) {
    throw new Error("unsupported checkpoint schema");
  }
  return decoded.state;
}
