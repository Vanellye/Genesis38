#!/usr/bin/env python3
"""DIG.tool local diagnostics API. Only fixed, read-only tools are executable."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.request import Request, urlopen
from urllib.error import URLError, HTTPError
from pathlib import Path
import json
import os
import subprocess
import sys

ROOT = Path(__file__).resolve().parent
HOST = "127.0.0.1"
PORT = int(os.environ.get("GENESIS38_DIG_PORT", "8767"))
TOKEN = os.environ.get("GENESIS38_DIG_TOKEN", "")
MAX_BODY = 4096
MAX_OUTPUT = 12000
HEALTH_URLS = {
    "gateway-health": "http://127.0.0.1:8080/health",
    "local-ai-health": "http://127.0.0.1:11434/health",
    "quantum-health": "http://127.0.0.1:8788/health",
    "canis-health": "http://127.0.0.1:8766/health",
}
TOOLS = {
    "gateway-health": "Check the local Atelier gateway.",
    "local-ai-health": "Check the existing local inference server.",
    "quantum-health": "Check the local classical Quantum simulation API.",
    "canis-health": "Check the local CANIS Alpha service.",
    "canis-registry": "Read the authenticated local CANIS companion registry.",
    "git-status": "Read the current Atelier checkout status.",
    "validate-tests": "Run the fixed Python service and gateway regression tests.",
}

def health(name):
    url = HEALTH_URLS[name]
    with urlopen(url, timeout=4) as response:
        payload = response.read(4096).decode("utf-8", "replace")
        return {"tool": name, "ok": 200 <= response.status < 300, "status": response.status, "result": payload}

def run_tool(name):
    if name not in TOOLS:
        raise ValueError("Unknown DIG tool. Use GET /v1/tools to list allowed tools.")
    if name in HEALTH_URLS:
        return health(name)
    if name == "canis-registry":
        token = os.environ.get("CANIS_GATEWAY_TOKEN", "")
        if not token:
            raise RuntimeError("Local CANIS gateway token is not configured.")
        req = Request("http://127.0.0.1:8766/v1/companions",
                      headers={"Accept": "application/json", "Authorization": "Bearer " + token})
        with urlopen(req, timeout=8) as response:
            payload = json.loads(response.read(MAX_OUTPUT).decode("utf-8"))
        return {"tool": name, "ok": True, "companions": payload}
    if name == "git-status":
        command = ["git", "status", "--short", "--branch"]
        timeout = 10
    else:
        command = [sys.executable, "-B", "-m", "unittest", "-v",
                   "test_quantum_service.py", "test_gateway_config.py", "test_dig_service.py"]
        timeout = 120
    env = {k: v for k, v in os.environ.items()
           if k not in ("GENESIS38_DIG_TOKEN", "GENESIS38_CANIS_TOKEN", "CANIS_GATEWAY_TOKEN")}
    result = subprocess.run(command, cwd=str(ROOT), env=env, capture_output=True,
                            text=True, timeout=timeout, check=False)
    output = (result.stdout + "\n" + result.stderr)[-MAX_OUTPUT:]
    return {"tool": name, "ok": result.returncode == 0, "exit_code": result.returncode, "output": output}

class Handler(BaseHTTPRequestHandler):
    def send_json(self, status, payload):
        data = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(data)

    def authorized(self):
        return bool(TOKEN) and self.headers.get("Authorization") == "Bearer " + TOKEN

    def do_GET(self):
        if self.path == "/health":
            return self.send_json(200, {"status": "ok", "service": "DIG.tool", "mode": "allowlisted-diagnostics"})
        if self.path == "/v1/tools":
            if not self.authorized():
                return self.send_json(401, {"error": "unauthorized"})
            return self.send_json(200, {"tools": [{"name": k, "description": v} for k, v in TOOLS.items()]})
        self.send_json(404, {"error": "not found"})

    def do_POST(self):
        if self.path != "/v1/run":
            return self.send_json(404, {"error": "not found"})
        if not self.authorized():
            return self.send_json(401, {"error": "unauthorized"})
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            length = 0
        if length <= 0 or length > MAX_BODY:
            return self.send_json(413, {"error": "invalid request size"})
        try:
            body = json.loads(self.rfile.read(length).decode("utf-8"))
            if not isinstance(body, dict) or set(body) != {"tool"} or not isinstance(body["tool"], str):
                return self.send_json(400, {"error": "expected exactly one string field: tool"})
            result = run_tool(body["tool"])
            return self.send_json(200 if result.get("ok", True) else 502, result)
        except ValueError as exc:
            return self.send_json(400, {"error": str(exc)})
        except (URLError, HTTPError, TimeoutError, OSError, RuntimeError, subprocess.TimeoutExpired) as exc:
            return self.send_json(503, {"status": "unavailable", "error": str(exc)[:240]})
        except (json.JSONDecodeError, UnicodeDecodeError):
            return self.send_json(400, {"error": "invalid JSON"})

    def log_message(self, fmt, *args):
        print("[DIG.tool] " + fmt % args)

if __name__ == "__main__":
    if not TOKEN:
        raise SystemExit("GENESIS38_DIG_TOKEN must be configured before starting DIG.tool.")
    print("DIG.tool diagnostics API listening on http://127.0.0.1:%d" % PORT)
    ThreadingHTTPServer((HOST, PORT), Handler).serve_forever()
