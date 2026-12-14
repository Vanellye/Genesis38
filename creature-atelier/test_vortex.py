import json, tempfile, unittest
from pathlib import Path
from vortex import Vortex

class VortexTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.root = Path(self.temp.name) / "vortex"
        self.source = Path(self.temp.name) / "source.bin"
        self.source.write_bytes(b"\x00raw-data\xff")
        self.engine = Vortex(self.root)
    def tearDown(self): self.temp.cleanup()
    def test_ingest_preserves_original_and_quarantines_copy(self):
        before = self.source.read_bytes()
        result = self.engine.ingest(str(self.source))
        self.assertEqual(result["status"], "QUARANTINED_PENDING_REVIEW")
        self.assertEqual(self.source.read_bytes(), before)
        self.assertEqual(Path(result["stored"]).read_bytes(), before)
        self.assertTrue(self.engine.verify()["ok"])
    def test_duplicate_is_idempotent(self):
        self.engine.ingest(str(self.source))
        result = self.engine.ingest(str(self.source))
        self.assertEqual(result["status"], "duplicate")
        self.assertEqual(self.engine.verify()["events_checked"], 1)
    def test_tampered_object_is_detected(self):
        result = self.engine.ingest(str(self.source))
        target = Path(result["stored"])
        target.chmod(0o600)
        target.write_bytes(b"tampered")
        self.assertFalse(self.engine.verify()["ok"])
    def test_ledger_tampering_is_detected(self):
        self.engine.ingest(str(self.source))
        ledger = self.root / "ledger" / "events.jsonl"
        event = json.loads(ledger.read_text())
        event["status"] = "APPROVED"
        ledger.write_text(json.dumps(event) + "\n")
        with self.assertRaises(ValueError): self.engine.verify()
    def test_symlink_rejected(self):
        link = Path(self.temp.name) / "link.bin"
        link.symlink_to(self.source)
        with self.assertRaises(ValueError): self.engine.ingest(str(link))

if __name__ == "__main__": unittest.main()
