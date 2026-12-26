import { createHash } from "node:crypto";

export const STREAM_TYPES = Object.freeze([
  "upstream", "downstream", "round", "quiet", "quantum",
  "meta", "alpha", "beta", "delta", "psi", "unknown"
]);

const digest = value => createHash("sha256").update(value).digest("hex");

export function classifyStream(event) {
  const raw = String(event?.stream ?? "unknown").trim().toLowerCase();
  const stream = STREAM_TYPES.includes(raw) ? raw : "unknown";
  const payload = event?.payload;
  const canonical = JSON.stringify({ stream, payload, source: event?.source ?? "unattributed" });
  const flags = [];
  if (stream === "unknown") flags.push("unknown-stream");
  if (event?.source == null) flags.push("missing-provenance");
  if (event?.trusted !== true) flags.push("untrusted-origin");
  if (event?.integrity !== "verified") flags.push("integrity-unverified");
  if (payload == null) flags.push("empty-payload");
  return {
    event_id: digest(canonical).slice(0, 24),
    stream,
    source: String(event?.source ?? "unattributed"),
    payload,
    flags,
    disposition: flags.length ? "quarantine-review" : "observe",
    integrity: event?.integrity ?? "unverified"
  };
}

export function createObserver({ knownStreams = STREAM_TYPES, maxQueue = 1000 } = {}) {
  const queue = [];
  const counts = new Map();
  const observe = event => {
    const result = classifyStream(event);
    if (queue.length >= maxQueue) queue.shift();
    queue.push(result);
    counts.set(result.stream, (counts.get(result.stream) ?? 0) + 1);
    return result;
  };
  return Object.freeze({
    observe,
    snapshot: () => ({ observed: queue.length, counts: Object.fromEntries(counts), events: [...queue] }),
    knownStreams: [...knownStreams]
  });
}
