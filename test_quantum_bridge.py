import unittest
from unittest.mock import patch
import quantum_bridge as bridge

class BridgeValidationTests(unittest.TestCase):
    def test_valid_emulator_request(self):
        with patch.object(bridge,"DEVICE","H2-1E"),patch.object(bridge,"BACKEND_CLASS","emulator"):
            qasm,shots,backend=bridge.validate_request({"qasm":'OPENQASM 2.0;\ninclude "qelib1.inc";\nqreg q[1];\ncreg c[1];\nmeasure q[0] -> c[0];',"shots":128,"backend_class":"emulator"})
        self.assertIn("OPENQASM",qasm);self.assertEqual(shots,128);self.assertEqual(backend,"emulator")
    def test_hardware_needs_server_opt_in_and_per_job_approval(self):
        with patch.object(bridge,"DEVICE","H2-1"),patch.object(bridge,"BACKEND_CLASS","hardware"),patch.object(bridge,"ALLOW_HARDWARE",False):
            with self.assertRaises(PermissionError):bridge.validate_request({"qasm":"OPENQASM 2.0;","backend_class":"hardware","hardware_approved":True})
        with patch.object(bridge,"DEVICE","H2-1"),patch.object(bridge,"BACKEND_CLASS","hardware"),patch.object(bridge,"ALLOW_HARDWARE",True):
            with self.assertRaises(PermissionError):bridge.validate_request({"qasm":"OPENQASM 2.0;","backend_class":"hardware","hardware_approved":False})
    def test_invalid_shots_rejected(self):
        with patch.object(bridge,"DEVICE","H2-1"):
            with self.assertRaises(ValueError):bridge.validate_request({"qasm":"OPENQASM 2.0;","shots":0})
if __name__=="__main__":unittest.main()
