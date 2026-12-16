import unittest
from quantum_service import run, validate

class QuantumServiceTests(unittest.TestCase):
    def test_bell_state(self):
        result = run({"qubits": 2, "gates": [{"name": "H", "qubit": 0}, {"name": "CX", "control": 0, "target": 1}], "shots": 4096, "seed": 42})
        p = result["probabilities"]
        self.assertAlmostEqual(p[0], 0.5, places=8)
        self.assertAlmostEqual(p[1], 0.0, places=8)
        self.assertAlmostEqual(p[2], 0.0, places=8)
        self.assertAlmostEqual(p[3], 0.5, places=8)
        self.assertEqual(sum(result["counts"].values()), 4096)
        self.assertEqual(result["evidence_class"], "simulated")

    def test_rotation(self):
        result = run({"qubits": 1, "gates": [{"name": "RX", "qubit": 0, "theta": 3.141592653589793}], "shots": 64, "seed": 7})
        self.assertAlmostEqual(result["probabilities"][0], 0.0, places=8)
        self.assertAlmostEqual(result["probabilities"][1], 1.0, places=8)

    def test_reject_invalid_qubits(self):
        with self.assertRaises(ValueError):
            run({"qubits": 9, "gates": [], "shots": 10})

    def test_reject_invalid_gate_target(self):
        with self.assertRaises(ValueError):
            run({"qubits": 2, "gates": [{"name": "CX", "control": 0, "target": 2}], "shots": 10})

    def test_reject_unsupported_gate(self):
        with self.assertRaises(ValueError):
            run({"qubits": 1, "gates": [{"name": "MAGIC", "qubit": 0}], "shots": 10})

if __name__ == "__main__":
    unittest.main()
