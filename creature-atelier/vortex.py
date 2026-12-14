#!/usr/bin/env python3
"""GENESIS38 VORTEX: low-overhead, quarantine-first file ingestion."""
from __future__ import annotations
import argparse, hashlib, json, os, re, shutil, sys, tempfile
from datetime import datetime, timezone
from pathlib import Path

DEFAULT_ROOT = Path.home() / ".local" / "share" / "genesis38" / "vortex"
DIRS = ("incoming", "raw", "quarantine", "approved", "ledger", "tmp")

def digest(path):
    h = hashlib.sha256()
    with Path(path).open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()

def canonical_hash(value):
    data = json.dumps(value, sort_keys=True, separators=(",", ":"), ensure_ascii=False)
    return hashlib.sha256(data.encode("utf-8")).hexdigest()

class Vortex:
    def __init__(self, root=DEFAULT_ROOT):
        self.root = Path(root).expanduser()
        for name in DIRS:
            (self.root / name).mkdir(parents=True, exist_ok=True)
        for path in [self.root, *(self.root / n for n in DIRS)]:
            try: path.chmod(0o700)
            except OSError: pass
        self.ledger = self.root / "ledger" / "events.jsonl"

    def events(self):
        previous = "0" * 64
        if not self.ledger.exists(): return
        with self.ledger.open(encoding="utf-8") as stream:
            for number, line in enumerate(stream, 1):
                if not line.strip(): continue
                event = json.loads(line)
                claimed = event.get("event_hash")
                body = {k: v for k, v in event.items() if k != "event_hash"}
                if body.get("previous_event_hash") != previous:
                    raise ValueError(f"ledger chain break at line {number}")
                if canonical_hash(body) != claimed:
                    raise ValueError(f"ledger hash mismatch at line {number}")
                previous = claimed
                yield event

    def append(self, body):
        previous = "0" * 64
        for event in self.events(): previous = event["event_hash"]
        record = dict(body)
        record["previous_event_hash"] = previous
        record["event_hash"] = canonical_hash(record)
        fd = os.open(str(self.ledger), os.O_WRONLY | os.O_CREAT | os.O_APPEND, 0o600)
        with os.fdopen(fd, "a", encoding="utf-8") as stream:
            stream.write(json.dumps(record, sort_keys=True) + "\n")
            stream.flush()
            os.fsync(stream.fileno())
        return record

    def ingest(self, source):
        original = Path(source).expanduser()
        if original.is_symlink(): raise ValueError("symbolic-link input rejected")
        original = original.resolve(strict=True)
        if not original.is_file(): raise ValueError("input must be a regular file")
        source_hash = digest(original)
        for event in self.events():
            if event.get("action") == "ingest" and event.get("source_sha256") == source_hash:
                existing = self.root / event["stored_relative_path"]
                if existing.is_file() and digest(existing) == source_hash:
                    return {"status": "duplicate", "sha256": source_hash, "stored": str(existing)}
        name = re.sub(r"[^A-Za-z0-9._-]+", "_", original.name)[:100] or "input.bin"
        relative = Path("quarantine") / f"{source_hash}_{name}"
        destination = self.root / relative
        fd, temp_name = tempfile.mkstemp(prefix=".vortex-", dir=str(self.root / "tmp"))
        os.close(fd)
        temp = Path(temp_name)
        try:
            shutil.copyfile(original, temp)
            if digest(temp) != source_hash: raise IOError("copy digest verification failed")
            try: temp.chmod(0o400)
            except OSError: pass
            os.replace(temp, destination)
        finally:
            temp.unlink(missing_ok=True)
        event = self.append({
            "schema": "genesis38.vortex.event.v1", "action": "ingest",
            "status": "QUARANTINED_PENDING_REVIEW",
            "timestamp_utc": datetime.now(timezone.utc).isoformat(timespec="seconds"),
            "source_name": original.name, "source_sha256": source_hash,
            "stored_relative_path": str(relative), "stored_sha256": digest(destination),
            "executed": False, "approval": "none"
        })
        return {"status": event["status"], "sha256": source_hash,
                "stored": str(destination), "event_hash": event["event_hash"]}

    def verify(self):
        count, problems = 0, []
        for event in self.events():
            count += 1
            if event.get("action") == "ingest":
                stored = self.root / event["stored_relative_path"]
                if not stored.is_file(): problems.append(f"missing object: {stored}")
                elif digest(stored) != event.get("stored_sha256"):
                    problems.append(f"object digest mismatch: {stored}")
                elif event.get("source_sha256") != event.get("stored_sha256"):
                    problems.append(f"source/copy mismatch: {stored}")
        return {"ok": not problems, "events_checked": count, "problems": problems}

def main(argv=None):
    parser = argparse.ArgumentParser(description="GENESIS38 VORTEX quarantine-first ingest")
    parser.add_argument("--root", type=Path, default=DEFAULT_ROOT)
    commands = parser.add_subparsers(dest="command", required=True)
    commands.add_parser("init")
    ingest = commands.add_parser("ingest")
    ingest.add_argument("file")
    commands.add_parser("verify")
    args = parser.parse_args(argv)
    try:
        engine = Vortex(args.root)
        result = ({"status": "initialized", "root": str(engine.root)} if args.command == "init"
                  else engine.ingest(args.file) if args.command == "ingest" else engine.verify())
        print(json.dumps(result, indent=2))
        return 0 if result.get("ok", True) else 1
    except Exception as exc:
        print(json.dumps({"ok": False, "error": str(exc)}), file=sys.stderr)
        return 2

if __name__ == "__main__":
    raise SystemExit(main())
