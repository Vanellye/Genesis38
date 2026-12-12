import { randomUUID } from "node:crypto";

export const CONTRACT_VERSION = "1.0.0";
const JOB_ID = /^[a-zA-Z0-9][a-zA-Z0-9._-]{1,63}$/;
const NAME = /^[a-z][a-z0-9._-]{1,63}$/;
const EVENT_ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const JOB_KEYS = new Set(["jobId", "handler", "trigger", "timeoutMs", "enabled", "nextRunAt", "createdAt"]);
const TRIGGER_KEYS = {
  event: new Set(["type", "name"]),
  interval: new Set(["type", "everyMs"])
};

function plainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value) &&
    (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null);
}

function rejectUnknownKeys(value, allowed, label) {
  for (const key of Object.keys(value)) {
    if (!allowed.has(key)) throw new TypeError(`${label} contains unsupported property: ${key}`);
  }
}

export function cloneJson(value, { maxBytes = 65_536, label = "value" } = {}) {
  let encoded;
  try { encoded = JSON.stringify(value); }
  catch { throw new TypeError(`${label} must be JSON-serializable`); }
  if (encoded === undefined) throw new TypeError(`${label} must be JSON-serializable`);
  if (Buffer.byteLength(encoded, "utf8") > maxBytes) throw new RangeError(`${label} exceeds ${maxBytes} bytes`);
  return JSON.parse(encoded);
}

export function validateJobDefinition(job, { defaultTimeoutMs = 15_000, now = Date.now() } = {}) {
  if (!plainObject(job)) throw new TypeError("Job object required");
  rejectUnknownKeys(job, JOB_KEYS, "Job");
  const jobId = job.jobId;
  if (jobId !== undefined && (typeof jobId !== "string" || !JOB_ID.test(jobId))) {
    throw new TypeError("jobId must be 2..64 safe characters");
  }
  if (typeof job.handler !== "string" || !NAME.test(job.handler)) {
    throw new TypeError("handler must be a registered safe identifier");
  }
  if (!plainObject(job.trigger) || !["event", "interval"].includes(job.trigger.type)) {
    throw new TypeError("trigger must be an event or interval object");
  }
  rejectUnknownKeys(job.trigger, TRIGGER_KEYS[job.trigger.type], "Trigger");
  if (job.trigger.type === "event" && (typeof job.trigger.name !== "string" || !NAME.test(job.trigger.name))) {
    throw new TypeError("Invalid event trigger name");
  }
  if (job.trigger.type === "interval" && (!Number.isSafeInteger(job.trigger.everyMs) || job.trigger.everyMs < 1_000 || job.trigger.everyMs > 31_536_000_000)) {
    throw new RangeError("interval must be 1000..31536000000ms");
  }
  const timeoutMs = job.timeoutMs ?? defaultTimeoutMs;
  if (!Number.isSafeInteger(timeoutMs) || timeoutMs < 100 || timeoutMs > 300_000) {
    throw new RangeError("timeoutMs must be 100..300000");
  }
  if (job.enabled !== undefined && typeof job.enabled !== "boolean") throw new TypeError("enabled must be boolean");
  if (job.nextRunAt !== undefined && (!Number.isFinite(Date.parse(job.nextRunAt)) || typeof job.nextRunAt !== "string")) {
    throw new TypeError("nextRunAt must be an ISO-compatible timestamp");
  }
  if (job.createdAt !== undefined && (!Number.isFinite(Date.parse(job.createdAt)) || typeof job.createdAt !== "string")) {
    throw new TypeError("createdAt must be an ISO-compatible timestamp");
  }
  const createdAt = new Date(now).toISOString();
  const nextRunAt = job.trigger.type === "interval"
    ? new Date(job.nextRunAt ? Date.parse(job.nextRunAt) : now + job.trigger.everyMs).toISOString()
    : null;
  return {
    jobId: jobId ?? randomUUID(),
    handler: job.handler,
    trigger: cloneJson(job.trigger, { label: "trigger" }),
    timeoutMs,
    enabled: job.enabled !== false,
    nextRunAt,
    createdAt
  };
}

export function validateEventEnvelope(eventName, payload = {}, eventId = randomUUID()) {
  if (typeof eventName !== "string" || !NAME.test(eventName)) throw new TypeError("Invalid event name");
  if (typeof eventId !== "string" || !EVENT_ID.test(eventId)) throw new TypeError("Invalid event ID");
  if (!plainObject(payload)) throw new TypeError("Event payload must be a plain JSON object");
  const safePayload = cloneJson(payload, { maxBytes: 65_536, label: "event payload" });
  return { contractVersion: CONTRACT_VERSION, eventName, eventId, payload: safePayload };
}
