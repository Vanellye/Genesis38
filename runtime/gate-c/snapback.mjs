const ALLOWED = new Set(["observe", "quarantine", "suspend-source", "restore-checkpoint"]);

export function createSnapbackController({ now = () => Date.now(), suspensionMs = 60_000 } = {}) {
  const suspended = new Map();
  const history = [];
  function apply({ action, source, reason, checkpoint, restore }) {
    if (!ALLOWED.has(action)) throw new TypeError("unsupported snapback action");
    if (!source || !reason) throw new TypeError("source and reason are required");
    const record = { action, source, reason, at: now(), reversible: true };
    if (action === "suspend-source") {
      suspended.set(source, record.at + suspensionMs);
      record.expires_at = record.at + suspensionMs;
    }
    if (action === "restore-checkpoint") {
      if (typeof restore !== "function" || !checkpoint) throw new TypeError("verified checkpoint and restore callback required");
      restore(checkpoint);
    }
    history.push(record);
    return Object.freeze({ ...record });
  }
  function isSuspended(source) {
    const until = suspended.get(source);
    if (until == null) return false;
    if (until <= now()) { suspended.delete(source); return false; }
    return true;
  }
  return Object.freeze({ apply, isSuspended, history: () => [...history] });
}
