#!/usr/bin/env python3
"""Genesis38 1.6.5 same-origin local service gateway.

Serves the Atelier and proxies only to loopback services, avoiding browser CORS
failures between the page and Termux inference/quantum processes.
"""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.error import HTTPError, URLError
from urllib.parse import unquote, urlsplit
from urllib.request import Request, urlopen
from pathlib import Path
import json
import os

ROOT = Path(__file__).resolve().parent
HOST = "127.0.0.1"
PORT = int(os.environ.get("PORT", "8080"))
LOCAL_AI = os.environ.get("GENESIS38_LOCAL_AI_URL", "http://127.0.0.1:11434").rstrip("/")
QUANTUM = os.environ.get("GENESIS38_QUANTUM_URL", "http://127.0.0.1:8788").rstrip("/")
NEXUS = os.environ.get("GENESIS38_NEXUS_URL", "http://127.0.0.1:8765").rstrip("/")
CANIS = os.environ.get("GENESIS38_CANIS_URL", "").rstrip("/")
DIG = os.environ.get("GENESIS38_DIG_URL", "").rstrip("/")
MAX_BODY = 2 * 1024 * 1024
TIMEOUT = 135

def loopback_only(url):
    p = urlsplit(url)
    return p.scheme == "http" and p.hostname in ("127.0.0.1", "localhost", "::1")

for _url in (LOCAL_AI, QUANTUM, NEXUS):
    if not loopback_only(_url):
        raise SystemExit("Local service targets must be HTTP loopback URLs.")

def proxy_url(path):
    routes = (
        ("/api/mesh/local", LOCAL_AI),
        ("/api/mesh/quantum", QUANTUM),
        ("/api/mesh/nexus", NEXUS),
        ("/api/mesh/canis", CANIS),
        ("/api/mesh/dig", DIG),
    )
    for prefix, base in routes:
        if path == prefix or path.startswith(prefix + "/"):
            if not base:
                return None
            suffix = path[len(prefix):] or "/"
            return base + suffix
    return None

class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def send_json(self, status, payload):
        data = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(data)

    def proxy(self, method):
        target = proxy_url(urlsplit(self.path).path)
        if not target:
            self.send_json(503, {"status": "not-configured", "error": "Optional service URL is not configured."})
            return
        body = None
        if method == "POST":
            length = int(self.headers.get("Content-Length", "0"))
            if length <= 0 or length > MAX_BODY:
                self.send_json(413, {"error": "Request body is empty or too large."})
                return
            body = self.rfile.read(length)
        headers = {"Accept": self.headers.get("Accept", "application/json")}
        if body is not None:
            headers["Content-Type"] = self.headers.get("Content-Type", "application/json")
        req = Request(target, data=body, headers=headers, method=method)
        try:
            with urlopen(req, timeout=TIMEOUT if method == "POST" else 8) as response:
                data = response.read(MAX_BODY + 1)
                if len(data) > MAX_BODY:
                    self.send_json(502, {"error": "Upstream response exceeded gateway limit."})
                    return
                self.send_response(response.status)
                self.send_header("Content-Type", response.headers.get("Content-Type", "application/json"))
                self.send_header("Content-Length", str(len(data)))
                self.send_header("Cache-Control", "no-store")
                self.end_headers()
                self.wfile.write(data)
        except HTTPError as exc:
            data = exc.read(MAX_BODY)
            self.send_response(exc.code)
            self.send_header("Content-Type", exc.headers.get("Content-Type", "application/json"))
            self.send_header("Content-Length", str(len(data)))
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            self.wfile.write(data)
        except (URLError, TimeoutError, OSError) as exc:
            self.send_json(503, {"status": "unavailable", "error": str(exc)[:240]})

    def do_GET(self):
        if urlsplit(self.path).path.startswith("/api/mesh/"):
            return self.proxy("GET")
        return super().do_GET()

    def do_POST(self):
        if urlsplit(self.path).path.startswith("/api/mesh/"):
            return self.proxy("POST")
        self.send_json(404, {"error": "Route not found."})

    def log_message(self, fmt, *args):
        print("[Genesis38 Gateway] " + fmt % args)

if __name__ == "__main__":
    print("Genesis38 1.6.5 unified gateway")
    print("Atelier: http://%s:%s/" % (HOST, PORT))
    print("Local AI: %s · Quantum: %s · Nexus: %s" % (LOCAL_AI, QUANTUM, NEXUS))
    print("CANIS: %s · DIG: %s" % (CANIS or "not configured", DIG or "not configured"))
    print("Loopback-only bind; cloud credentials remain outside this gateway.")
    ThreadingHTTPServer((HOST, PORT), Handler).serve_forever()
