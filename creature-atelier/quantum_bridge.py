#!/usr/bin/env python3
"""Local-only Genesis38 bridge to Quantinuum Nexus.

Install: python -m pip install qnexus pytket
Run: GENESIS38_NEXUS_DEVICE=H2-1LE GENESIS38_BACKEND_CLASS=emulator python quantum_bridge.py
"""
from __future__ import annotations
import json
import os
import re
from datetime import datetime, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

HOST = "127.0.0.1"
PORT = int(os.environ.get("GENESIS38_QUANTUM_PORT", "8765"))
DEVICE = os.environ.get("GENESIS38_NEXUS_DEVICE", "").strip()
BACKEND_CLASS = os.environ.get("GENESIS38_BACKEND_CLASS", "emulator").strip().lower()
ALLOW_HARDWARE = os.environ.get("GENESIS38_ALLOW_HARDWARE", "0") == "1"
MAX_BODY = 128_000
MAX_SHOTS = 100_000
QASM_HEADER = re.compile(r"^\s*OPENQASM\s+2\.0\s*;", re.I)
ALLOWED_ORIGINS = {
    "https://genesis38-creature-atelier.vercel.app",
    "https://vanellyetm-ux.github.io",
    "http://localhost",
    "http://127.0.0.1",
}


def validate_request(payload: dict) -> tuple[str, int, str]:
    qasm = payload.get("qasm")
    shots = payload.get("shots", 256)
    backend_class = payload.get("backend_class", "emulator")
    if not isinstance(qasm, str) or len(qasm) > 100_000 or not QASM_HEADER.search(qasm):
        raise ValueError("A valid OpenQASM 2.0 circuit is required.")
    if not isinstance(shots, int) or isinstance(shots, bool) or not 1 <= shots <= MAX_SHOTS:
        raise ValueError(f"Shots must be an integer between 1 and {MAX_SHOTS}.")
    if backend_class not in ("emulator", "hardware"):
        raise ValueError("backend_class must be emulator or hardware.")
    if not DEVICE:
        raise ValueError("Set GENESIS38_NEXUS_DEVICE to a device name available in your Nexus account.")
    if backend_class != BACKEND_CLASS:
        raise PermissionError("Requested backend class does not match the bridge's configured backend class.")
    if backend_class == "hardware":
        if not ALLOW_HARDWARE:
            raise PermissionError("Hardware submissions are disabled. Explicitly enable them only after reviewing quota, cost and device access.")
        if payload.get("hardware_approved") is not True:
            raise PermissionError("An explicit hardware approval flag is required for each submission.")
    return qasm, shots, backend_class


def execute_nexus(qasm: str, shots: int) -> dict:
    try:
        import qnexus as qnx
        from pytket.qasm import circuit_from_qasm_str
    except ImportError as exc:
        raise RuntimeError("Install qnexus and pytket: python -m pip install qnexus pytket") from exc

    # Credentials are handled by Quantinuum's supported login flow, not this app.
    qnx.login()
    project = qnx.projects.get_or_create(name="Genesis38 Quantum Lab")
    circuit = circuit_from_qasm_str(qasm)
    stamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    name = "genesis38-" + stamp
    circuit_ref = qnx.circuits.upload(name=name, circuit=circuit, project=project)
    config = qnx.QuantinuumConfig(device_name=DEVICE)
    compiled = qnx.compile(
        programs=[circuit_ref],
        name=name + "-compile",
        optimisation_level=1,
        backend_config=config,
        project=project,
        timeout=500,
    )
    results = qnx.execute(
        programs=compiled,
        name=name + "-execute",
        n_shots=[shots],
        backend_config=config,
        project=project,
        timeout=500,
    )
    counts = results[0].get_counts()
    return {
        "provider": "Quantinuum Nexus",
        "device": DEVICE,
        "job_name": name,
        "counts": {str(k): int(v) for k, v in counts.items()},
        "evidence_class": "hardware-result" if BACKEND_CLASS == "hardware" else "provider-emulator-result",
    }


class Handler(BaseHTTPRequestHandler):
    server_version = "Genesis38QuantumBridge/1.0"

    def _cors(self) -> None:
        origin = self.headers.get("Origin", "")
        if origin in ALLOWED_ORIGINS or origin.startswith(("https://genesis38-static-", "https://genesis38-creature-atelier-")):
            self.send_header("Access-Control-Allow-Origin", origin)
            self.send_header("Vary", "Origin")
            self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
            self.send_header("Access-Control-Allow-Headers", "Content-Type")
            self.send_header("Access-Control-Allow-Private-Network", "true")

    def _send(self, status: int, body: dict) -> None:
        data = json.dumps(body).encode("utf-8")
        self.send_response(status)
        self._cors()
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(data)

    def do_OPTIONS(self) -> None:
        self.send_response(204)
        self._cors()
        self.send_header("Content-Length", "0")
        self.end_headers()

    def do_GET(self) -> None:
        if self.path != "/health":
            self._send(404, {"error": "Not found"})
            return
        self._send(200, {
            "provider": "Quantinuum Nexus",
            "status": "configured" if DEVICE else "needs-device-configuration",
            "device": DEVICE or None,
            "backend_class": BACKEND_CLASS,
            "hardware_enabled": ALLOW_HARDWARE,
            "bind": HOST,
        })

    def do_POST(self) -> None:
        if self.path != "/api/quantum/run":
            self._send(404, {"error": "Not found"})
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if length <= 0 or length > MAX_BODY:
                raise ValueError("Request body is empty or too large.")
            payload = json.loads(self.rfile.read(length))
            qasm, shots, _ = validate_request(payload)
            self._send(200, execute_nexus(qasm, shots))
        except PermissionError as exc:
            self._send(403, {"error": str(exc)})
        except (ValueError, json.JSONDecodeError) as exc:
            self._send(400, {"error": str(exc)})
        except Exception as exc:
            self._send(502, {"error": str(exc)})

    def log_message(self, fmt: str, *args) -> None:
        print("[Genesis38 Quantum Bridge] " + fmt % args)


if __name__ == "__main__":
    print(f"Genesis38 Nexus bridge listening only on http://{HOST}:{PORT}")
    print(f"Device={DEVICE or 'not configured'} backend={BACKEND_CLASS} hardware_enabled={ALLOW_HARDWARE}")
    ThreadingHTTPServer((HOST, PORT), Handler).serve_forever()
