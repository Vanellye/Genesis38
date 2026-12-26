import { createServer as httpCreateServer } from "node:http";
import { sampleBellPair } from "./quantum.mjs";

export function createGateCServer({ readiness = () => true } = {}) {
  return httpCreateServer((req, res) => {
    const send = (status, value) => {
      res.writeHead(status, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" });
      res.end(JSON.stringify(value));
    };
    if (req.method !== "GET") return send(405, { ok: false, error: "method_not_allowed" });
    if (req.url === "/healthz") return send(200, { ok: true, service: "genesis38-gate-c" });
    if (req.url === "/readyz") {
      const ready = Boolean(readiness());
      return send(ready ? 200 : 503, { ok: ready, ready });
    }
    if (req.url === "/quantum/bell") return send(200, sampleBellPair(1000));
    return send(404, { ok: false, error: "not_found" });
  });
}

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  const port = Number(process.env.PORT || 8080);
  const host = process.env.HOST || "127.0.0.1";
  if (host !== "127.0.0.1" && process.env.ALLOW_EXTERNAL_BIND !== "1") {
    throw new Error("external bind requires ALLOW_EXTERNAL_BIND=1");
  }
  const server = createGateCServer();
  server.listen(port, host, () => console.log(`Gate C listening on http://${host}:${port}`));
}
