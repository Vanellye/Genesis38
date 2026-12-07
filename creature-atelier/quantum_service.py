#!/usr/bin/env python3
"""Genesis38 local Quantum service: bounded classical statevector simulator API.

This is a local software simulator, not quantum hardware or a provider emulator.
"""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import math
import os
import random

HOST = "127.0.0.1"
PORT = int(os.environ.get("GENESIS38_QUANTUM_PORT", "8788"))
MAX_BODY = 128_000
MAX_SHOTS = 100_000
MAX_QUBITS = 8
MAX_GATES = 160

def validate(qubits, gates, shots):
    if not isinstance(qubits, int) or isinstance(qubits, bool) or not 1 <= qubits <= MAX_QUBITS:
        raise ValueError("qubits must be an integer from 1 to 8")
    if not isinstance(gates, list) or len(gates) > MAX_GATES:
        raise ValueError("gates must be an array with at most 160 entries")
    if not isinstance(shots, int) or isinstance(shots, bool) or not 1 <= shots <= MAX_SHOTS:
        raise ValueError("shots must be an integer from 1 to 100000")
    for gate in gates:
        if not isinstance(gate, dict):
            raise ValueError("each gate must be an object")
        name = str(gate.get("name", "")).upper()
        if name in ("CX", "CNOT", "CZ", "SWAP"):
            control, target = gate.get("control"), gate.get("target")
            if not isinstance(control, int) or isinstance(control, bool) or not isinstance(target, int) or isinstance(target, bool):
                raise ValueError("controlled gates require integer control and target")
            if control == target or min(control, target) < 0 or max(control, target) >= qubits:
                raise ValueError("controlled gate qubit index is invalid")
        elif name in ("H", "X", "Y", "Z", "S", "T", "RX", "RY", "RZ"):
            q = gate.get("qubit")
            if not isinstance(q, int) or isinstance(q, bool) or not 0 <= q < qubits:
                raise ValueError("single-qubit gate index is invalid")
            if name in ("RX", "RY", "RZ"):
                theta = gate.get("theta")
                if not isinstance(theta, (int, float)) or isinstance(theta, bool) or not math.isfinite(theta):
                    raise ValueError("rotation gate requires a finite numeric theta in radians")
        else:
            raise ValueError("unsupported gate: " + name)

def single_matrix(name, theta=0.0):
    z = 0j
    if name == "H":
        v = 1 / math.sqrt(2)
        return ((v, v), (v, -v))
    if name == "X": return ((z, 1), (1, z))
    if name == "Y": return ((z, -1j), (1j, z))
    if name == "Z": return ((1, z), (z, -1))
    if name == "S": return ((1, z), (z, 1j))
    if name == "T": return ((1, z), (z, complex(math.sqrt(0.5), math.sqrt(0.5))))
    c, s = math.cos(theta / 2), math.sin(theta / 2)
    if name == "RX": return ((c, -1j*s), (-1j*s, c))
    if name == "RY": return ((c, -s), (s, c))
    if name == "RZ": return ((complex(math.cos(theta/2), -math.sin(theta/2)), z), (z, complex(math.cos(theta/2), math.sin(theta/2))))
    raise ValueError("unsupported gate")

def apply_single(state, qubit, matrix):
    bit = 1 << qubit
    out = state[:]
    for base in range(len(state)):
        if base & bit:
            continue
        a, b = state[base], state[base | bit]
        out[base] = matrix[0][0]*a + matrix[0][1]*b
        out[base | bit] = matrix[1][0]*a + matrix[1][1]*b
    return out

def statevector(qubits, gates):
    validate(qubits, gates, 1)
    state = [0j] * (1 << qubits)
    state[0] = 1 + 0j
    for gate in gates:
        name = str(gate["name"]).upper()
        if name in ("H", "X", "Y", "Z", "S", "T", "RX", "RY", "RZ"):
            state = apply_single(state, gate["qubit"], single_matrix(name, float(gate.get("theta", 0.0))))
            continue
        control, target = gate["control"], gate["target"]
        cbit, tbit = 1 << control, 1 << target
        out = state[:]
        if name == "CZ":
            for i in range(len(state)):
                if i & cbit and i & tbit:
                    out[i] = -state[i]
        elif name in ("CX", "CNOT"):
            for i in range(len(state)):
                if i & cbit and not i & tbit:
                    j = i | tbit
                    out[i], out[j] = state[j], state[i]
        elif name == "SWAP":
            for i in range(len(state)):
                if bool(i & cbit) != bool(i & tbit):
                    j = i ^ cbit ^ tbit
                    if i < j:
                        out[i], out[j] = state[j], state[i]
        state = out
    probabilities = [abs(a) ** 2 for a in state]
    total = sum(probabilities)
    if abs(total - 1.0) > 1e-8:
        raise ValueError("statevector normalization check failed")
    return state, probabilities

def run(payload):
    qubits = payload.get("qubits", 2)
    gates = payload.get("gates", [])
    shots = payload.get("shots", 1024)
    seed = payload.get("seed", 38)
    validate(qubits, gates, shots)
    state, probabilities = statevector(qubits, gates)
    rng = random.Random(seed)
    counts = {}
    for _ in range(shots):
        value = rng.random()
        cumulative = 0.0
        index = len(probabilities) - 1
        for i, probability in enumerate(probabilities):
            cumulative += probability
            if value < cumulative:
                index = i
                break
        bits = format(index, "0%db" % qubits)[::-1]
        counts[bits] = counts.get(bits, 0) + 1
    return {
        "engine": "Genesis38 local Python statevector simulator",
        "evidence_class": "simulated",
        "qubits": qubits,
        "shots": shots,
        "seed": seed,
        "statevector": [{"re": round(a.real, 10), "im": round(a.imag, 10)} for a in state],
        "probabilities": probabilities,
        "counts": counts,
    }

class Handler(BaseHTTPRequestHandler):
    server_version = "Genesis38QuantumService/1.0"

    def send_json(self, status, body):
        data = json.dumps(body).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        if self.path == "/health":
            self.send_json(200, {"status": "ok", "service": "Genesis38 Quantum", "engine": "classical-statevector", "evidence_class": "simulated", "qubits_max": MAX_QUBITS})
        else:
            self.send_json(404, {"error": "route not found"})

    def do_POST(self):
        if self.path != "/v1/quantum/run":
            self.send_json(404, {"error": "route not found"})
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if length <= 0 or length > MAX_BODY:
                self.send_json(413, {"error": "request body is empty or too large"})
                return
            payload = json.loads(self.rfile.read(length))
            if not isinstance(payload, dict):
                raise ValueError("request body must be a JSON object")
            self.send_json(200, run(payload))
        except (ValueError, TypeError, json.JSONDecodeError) as exc:
            self.send_json(400, {"error": str(exc)})

    def log_message(self, fmt, *args):
        print("[Genesis38 Quantum] " + fmt % args)

if __name__ == "__main__":
    print("Genesis38 local Quantum service · classical simulation only")
    print("Listening on http://%s:%s" % (HOST, PORT))
    ThreadingHTTPServer((HOST, PORT), Handler).serve_forever()
