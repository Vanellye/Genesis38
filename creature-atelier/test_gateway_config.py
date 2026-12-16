import importlib.util
import os
import unittest
from pathlib import Path

MODULE = Path(__file__).with_name("local_gateway.py")
SPEC = importlib.util.spec_from_file_location("g38_gateway", MODULE)
GATEWAY = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(GATEWAY)

class GatewayConfigTests(unittest.TestCase):
    def test_loopback_targets_allowed(self):
        for url in ("http://127.0.0.1:8766", "http://localhost:8767", "http://[::1]:8768"):
            self.assertTrue(GATEWAY.loopback_only(url), url)

    def test_remote_and_credentials_rejected(self):
        for url in ("https://example.com", "http://example.com", "http://user:pass@127.0.0.1:8766",
                    "http://127.0.0.1:8766?token=secret", "file:///tmp/x"):
            self.assertFalse(GATEWAY.loopback_only(url), url)

    def test_proxy_preserves_query_and_route(self):
        target, service = GATEWAY.proxy_target("/api/mesh/quantum/v1/run?shots=32")
        self.assertEqual(service, "quantum")
        self.assertEqual(target, GATEWAY.QUANTUM + "/v1/run?shots=32")

    def test_unconfigured_optional_tools_stay_unconfigured(self):
        target, service = GATEWAY.proxy_target("/api/mesh/canis/health")
        self.assertIsNone(target)
        self.assertEqual(service, "canis")

if __name__ == "__main__":
    unittest.main()
