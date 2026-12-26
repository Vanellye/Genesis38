import { createHash } from "node:crypto";

const hash = value => createHash("sha256").update(value).digest("hex");

export const THREAT_DOMAINS = Object.freeze({
  META: "metadata and control-plane anomalies",
  ALPHA: "initialization and identity anomalies",
  BETA: "behavioral and sequence anomalies",
  DELTA: "change, drift and integrity anomalies",
  PSI: "signal, inference and unexplained-pattern anomalies"
});

export function identifyThreat({ domain, source = "unknown", evidence = [], severity = "observe" }) {
  const key = String(domain ?? "").toUpperCase();
  if (!Object.hasOwn(THREAT_DOMAINS, key)) throw new TypeError("unknown threat domain");
  if (!Array.isArray(evidence)) throw new TypeError("evidence must be an array");
  const stable = JSON.stringify({ domain: key, source, evidence, severity });
  return Object.freeze({
    identifier: `G38-${key}-${hash(stable).slice(0, 16)}`,
    domain: key,
    meaning: THREAT_DOMAINS[key],
    source,
    evidence: [...evidence],
    severity,
    confidence: "unscored",
    action: "quarantine-and-review"
  });
}
