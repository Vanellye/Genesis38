import unittest
import dig_service

class DigServiceTests(unittest.TestCase):
    def test_tool_allowlist_is_fixed(self):
        self.assertIn("validate-tests", dig_service.TOOLS)
        self.assertIn("canis-registry", dig_service.TOOLS)
        self.assertNotIn("shell", dig_service.TOOLS)
        self.assertNotIn("exec", dig_service.TOOLS)

    def test_unknown_tool_rejected_without_execution(self):
        with self.assertRaises(ValueError):
            dig_service.run_tool("shell")

    def test_health_routes_are_loopback_only(self):
        self.assertTrue(all(url.startswith("http://127.0.0.1:") for url in dig_service.HEALTH_URLS.values()))

if __name__ == "__main__":
    unittest.main()
