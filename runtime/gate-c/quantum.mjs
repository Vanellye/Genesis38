// Classical state-vector-inspired Bell-pair sampling simulator. Not a quantum device.
import { randomInt } from "node:crypto";

export function sampleBellPair(shots = 1000) {
  if (!Number.isInteger(shots) || shots < 1 || shots > 1_000_000) {
    throw new RangeError("shots must be an integer from 1 to 1,000,000");
  }
  let same = 0;
  for (let i = 0; i < shots; i++) {
    const bit = randomInt(0, 2);
    const a = bit;
    const b = bit; // idealized correlated measurement in the same basis
    if (a === b) same++;
  }
  return {
    model: "ideal-bell-pair-classical-correlated-sampling",
    physical_quantum_hardware: false,
    shots,
    counts: { "00": same, "11": shots - same, "01": 0, "10": 0 },
    interpretation: "Illustrative same-basis correlation only; not evidence of physical entanglement or a Bell-inequality violation."
  };
}
