import { createServer } from 'node:http';
import { timingSafeEqual } from 'node:crypto';
import { AutomationEngine } from './engine.mjs';
import { assertGateCOperational } from './gate-c-quarantine.mjs';

// Fail closed before credentials, ledger locks, schedulers, or listeners start.
assertGateCOperational('automation-core HTTP server startup');

const token = process.env.OLPIRT_API_TOKEN;
if (!token || token.length < 32) throw new Error('Set OLPIRT_API_TOKEN to a random value of at least 32 characters.');
const port = Number(process.env.PORT ?? 8877);
if (!Number.isInteger(port) || port < 1024 || port > 65535) throw new Error('PORT must be 1024..65535');
const ledgerPath = process.env.OLPIRT_LEDGER_PATH ?? './data/automation-events.jsonl';
const engine = new AutomationEngine({ ledgerPath, handlers: { 'payload.echo': async payload => ({ accepted: true, payload }) }, maxConcurrency: Number(process.env.OLPIRT_MAX_CONCURRENCY ?? 2) });
await engine.start();

function authorized(req) {
  const supplied = req.headers.authorization ?? '';
  const expected = `Bearer ${token}`;
  const a = Buffer.from(supplied); const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}
async function body(req) {
  const chunks = []; let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 65_536) throw Object.assign(new Error('Request body too large'), { status: 413 });
    chunks.push(chunk);
  }
  if (!size) return {};
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8')); }
  catch { throw Object.assign(new Error('Body must be valid JSON'), { status: 400 }); }
}
function send(res, status, value) {
  const data = JSON.stringify(value);
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'content-length': Buffer.byteLength(data), 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' });
  res.end(data);
}

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://127.0.0.1');
    if (req.method === 'GET' && url.pathname === '/health') return send(res, 200, { status: 'ok', service: 'olpirt-automation-core', version: '0.1.0' });
    if (!authorized(req)) return send(res, 401, { error: 'unauthorized' });
    if (req.method === 'GET' && url.pathname === '/v1/jobs') return send(res, 200, { jobs: engine.snapshot().jobs });
    if (req.method === 'GET' && url.pathname === '/v1/instances') return send(res, 200, { instances: engine.snapshot().instances });
    if (req.method === 'POST' && url.pathname === '/v1/jobs') return send(res, 201, { job: await engine.addJob(await body(req)) });
    if (req.method === 'POST' && url.pathname.startsWith('/v1/events/')) {
      const eventName = decodeURIComponent(url.pathname.slice('/v1/events/'.length));
      const instances = await engine.emit(eventName, await body(req), { eventId: req.headers['idempotency-key'] ?? undefined });
      return send(res, 202, { queued: instances.length, instances });
    }
    if (req.method === 'POST' && url.pathname === '/v1/drain') return send(res, 200, { instances: await engine.drain() });
    return send(res, 404, { error: 'not_found' });
  } catch (error) { return send(res, error.status ?? 400, { error: error.message ?? 'request_failed' }); }
});

server.listen(port, '127.0.0.1', () => process.stdout.write(`OLPIRT automation core listening on 127.0.0.1:${port}\n`));
const scheduler = setInterval(async () => {
  try { await engine.dispatchDue(); await engine.drain(); }
  catch (error) { process.stderr.write(`scheduler_error: ${error.message}\n`); }
}, 1000);

async function shutdown() {
  clearInterval(scheduler);
  server.close(async () => { await engine.close(); process.exit(0); });
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
