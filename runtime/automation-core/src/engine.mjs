import { randomUUID } from 'node:crypto';
import { mkdir, open, readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';

const iso = value => new Date(value).toISOString();

export class AutomationEngine {
  constructor({ ledgerPath, handlers = {}, maxConcurrency = 2, defaultTimeoutMs = 15_000, clock = () => Date.now() }) {
    if (!ledgerPath) throw new TypeError('ledgerPath is required');
    if (!Number.isInteger(maxConcurrency) || maxConcurrency < 1 || maxConcurrency > 32) throw new RangeError('maxConcurrency must be 1..32');
    this.ledgerPath = resolve(ledgerPath);
    this.handlers = new Map(Object.entries(handlers));
    this.maxConcurrency = maxConcurrency;
    this.defaultTimeoutMs = defaultTimeoutMs;
    this.clock = clock;
    this.jobs = new Map();
    this.instances = new Map();
    this.active = new Map();
    this.queue = [];
    this.writeTail = Promise.resolve();
    this.lockHandle = null;
    this.started = false;
  }

  registerHandler(name, handler) {
    if (!/^[a-z][a-z0-9._-]{1,63}$/.test(name) || typeof handler !== 'function') throw new TypeError('Invalid handler registration');
    if (this.handlers.has(name)) throw new Error(`Handler already registered: ${name}`);
    this.handlers.set(name, handler);
  }

  async start() {
    if (this.started) return;
    await mkdir(dirname(this.ledgerPath), { recursive: true });
    try {
      this.lockHandle = await open(`${this.ledgerPath}.lock`, 'wx', 0o600);
      await this.lockHandle.writeFile(JSON.stringify({ pid: process.pid, startedAt: iso(this.clock()) }));
      await this.lockHandle.sync();
    } catch (error) {
      if (error.code === 'EEXIST') throw new Error('Ledger is already locked. Inspect the lock owner before recovery; it is never removed automatically.');
      throw error;
    }
    this.started = true;
    await this.#replay();
    for (const instance of this.instances.values()) {
      if (instance.status === 'RUNNING' || instance.status === 'QUEUED') {
        await this.#record({ type: 'INSTANCE_TRANSITION', instanceId: instance.instanceId, status: 'INTERRUPTED', at: iso(this.clock()), reason: 'process_restarted' });
        instance.status = 'INTERRUPTED';
      }
    }
  }

  async close() {
    await this.writeTail;
    if (this.lockHandle) {
      await this.lockHandle.close();
      this.lockHandle = null;
      const { unlink } = await import('node:fs/promises');
      await unlink(`${this.ledgerPath}.lock`);
    }
    this.started = false;
  }

  async addJob(job) {
    this.#assertStarted();
    const normalized = this.#validateJob(job);
    if (this.jobs.has(normalized.jobId)) throw new Error(`Duplicate job: ${normalized.jobId}`);
    this.jobs.set(normalized.jobId, normalized);
    await this.#record({ type: 'JOB_REGISTERED', job: normalized, at: iso(this.clock()) });
    return structuredClone(normalized);
  }

  async emit(eventName, payload = {}, { eventId = randomUUID() } = {}) {
    this.#assertStarted();
    if (!/^[a-z][a-z0-9._-]{1,63}$/.test(eventName)) throw new TypeError('Invalid event name');
    const matching = [...this.jobs.values()].filter(job => job.trigger.type === 'event' && job.trigger.name === eventName && job.enabled);
    const created = [];
    for (const job of matching) {
      const idempotencyKey = `${job.jobId}:${eventId}`;
      if ([...this.instances.values()].some(x => x.idempotencyKey === idempotencyKey)) continue;
      created.push(await this.#enqueue(job, payload, idempotencyKey));
    }
    await this.#record({ type: 'EVENT_ACCEPTED', eventName, eventId, matched: created.length, at: iso(this.clock()) });
    return created;
  }

  async dispatchDue(now = this.clock()) {
    this.#assertStarted();
    const due = [...this.jobs.values()].filter(job => job.enabled && job.trigger.type === 'interval' && Date.parse(job.nextRunAt) <= now);
    const created = [];
    for (const job of due) {
      const scheduledFor = job.nextRunAt;
      job.nextRunAt = iso(Date.parse(scheduledFor) + job.trigger.everyMs);
      await this.#record({ type: 'JOB_SCHEDULE_ADVANCED', jobId: job.jobId, nextRunAt: job.nextRunAt, at: iso(now) });
      created.push(await this.#enqueue(job, { scheduledFor }, `${job.jobId}:${scheduledFor}`));
    }
    return created;
  }

  async drain() {
    this.#assertStarted();
    while (this.queue.length && this.active.size < this.maxConcurrency) {
      const instanceId = this.queue.shift();
      const instance = this.instances.get(instanceId);
      if (!instance || instance.status !== 'QUEUED') continue;
      const promise = this.#run(instance).finally(() => this.active.delete(instanceId));
      this.active.set(instanceId, promise);
    }
    await Promise.all([...this.active.values()]);
    if (this.queue.length) return this.drain();
    return [...this.instances.values()].map(x => structuredClone(x));
  }

  snapshot() {
    return { jobs: [...this.jobs.values()].map(x => structuredClone(x)), instances: [...this.instances.values()].map(x => structuredClone(x)), activeCount: this.active.size, queuedCount: this.queue.length };
  }

  async #enqueue(job, input, idempotencyKey) {
    const prior = [...this.instances.values()].find(x => x.idempotencyKey === idempotencyKey);
    if (prior) return structuredClone(prior);
    const instance = { instanceId: randomUUID(), jobId: job.jobId, handler: job.handler, status: 'QUEUED', createdAt: iso(this.clock()), startedAt: null, finishedAt: null, idempotencyKey, input: structuredClone(input), output: null, error: null, attempts: 0 };
    this.instances.set(instance.instanceId, instance);
    await this.#record({ type: 'INSTANCE_CREATED', instance, at: iso(this.clock()) });
    this.queue.push(instance.instanceId);
    return structuredClone(instance);
  }

  async #run(instance) {
    const handler = this.handlers.get(instance.handler);
    if (!handler) return this.#finish(instance, 'FAILED', null, { code: 'HANDLER_NOT_REGISTERED' });
    instance.status = 'RUNNING'; instance.startedAt = iso(this.clock()); instance.attempts += 1;
    await this.#record({ type: 'INSTANCE_TRANSITION', instanceId: instance.instanceId, status: 'RUNNING', at: instance.startedAt });
    const timeoutMs = this.jobs.get(instance.jobId)?.timeoutMs ?? this.defaultTimeoutMs;
    const controller = new AbortController();
    let timeout;
    try {
      const result = await Promise.race([
        Promise.resolve().then(() => handler(structuredClone(instance.input), { signal: controller.signal, instanceId: instance.instanceId, jobId: instance.jobId })),
        new Promise((_, reject) => { timeout = setTimeout(() => { controller.abort(); reject(Object.assign(new Error('Execution timed out'), { code: 'TIMEOUT' })); }, timeoutMs); })
      ]);
      return this.#finish(instance, 'SUCCEEDED', result, null);
    } catch (error) {
      return this.#finish(instance, error.code === 'TIMEOUT' ? 'TIMED_OUT' : 'FAILED', null, { code: error.code ?? 'HANDLER_ERROR', message: String(error.message ?? error).slice(0, 500) });
    } finally { clearTimeout(timeout); }
  }

  async #finish(instance, status, output, error) {
    instance.status = status; instance.output = output === undefined ? null : output; instance.error = error; instance.finishedAt = iso(this.clock());
    await this.#record({ type: 'INSTANCE_FINISHED', instanceId: instance.instanceId, status, output: instance.output, error, at: instance.finishedAt });
    return structuredClone(instance);
  }

  async #record(event) {
    const line = `${JSON.stringify(event)}\n`;
    this.writeTail = this.writeTail.then(async () => {
      const handle = await open(this.ledgerPath, 'a', 0o600);
      try { await handle.write(line); await handle.sync(); } finally { await handle.close(); }
    });
    return this.writeTail;
  }

  async #replay() {
    let content = '';
    try { content = await readFile(this.ledgerPath, 'utf8'); } catch (error) { if (error.code !== 'ENOENT') throw error; }
    const lines = content.split('\n').filter(Boolean);
    for (let i = 0; i < lines.length; i++) {
      let event;
      try { event = JSON.parse(lines[i]); } catch { if (i === lines.length - 1) break; throw new Error(`Corrupt ledger at line ${i + 1}`); }
      if (event.type === 'JOB_REGISTERED') this.jobs.set(event.job.jobId, event.job);
      if (event.type === 'JOB_SCHEDULE_ADVANCED' && this.jobs.has(event.jobId)) this.jobs.get(event.jobId).nextRunAt = event.nextRunAt;
      if (event.type === 'INSTANCE_CREATED') this.instances.set(event.instance.instanceId, event.instance);
      if (event.type === 'INSTANCE_TRANSITION') { const x = this.instances.get(event.instanceId); if (x) x.status = event.status; }
      if (event.type === 'INSTANCE_FINISHED') { const x = this.instances.get(event.instanceId); if (x) Object.assign(x, { status: event.status, output: event.output, error: event.error, finishedAt: event.at }); }
    }
  }

  #validateJob(job) {
    if (!job || typeof job !== 'object') throw new TypeError('Job object required');
    const jobId = job.jobId ?? randomUUID();
    if (!/^[a-zA-Z0-9][a-zA-Z0-9._-]{1,63}$/.test(jobId)) throw new TypeError('jobId must be 2..64 safe characters');
    if (!this.handlers.has(job.handler)) throw new Error(`Unregistered handler: ${job.handler}`);
    if (!job.trigger || !['event', 'interval'].includes(job.trigger.type)) throw new TypeError('trigger must be event or interval');
    if (job.trigger.type === 'event' && !/^[a-z][a-z0-9._-]{1,63}$/.test(job.trigger.name ?? '')) throw new TypeError('Invalid event trigger name');
    if (job.trigger.type === 'interval' && (!Number.isSafeInteger(job.trigger.everyMs) || job.trigger.everyMs < 1000)) throw new RangeError('interval must be at least 1000ms');
    const timeoutMs = job.timeoutMs ?? this.defaultTimeoutMs;
    if (!Number.isSafeInteger(timeoutMs) || timeoutMs < 100 || timeoutMs > 300_000) throw new RangeError('timeoutMs must be 100..300000');
    return { jobId, handler: job.handler, trigger: structuredClone(job.trigger), timeoutMs, enabled: job.enabled !== false, nextRunAt: job.trigger.type === 'interval' ? iso(job.nextRunAt ? Date.parse(job.nextRunAt) : this.clock() + job.trigger.everyMs) : null, createdAt: iso(this.clock()) };
  }

  #assertStarted() { if (!this.started) throw new Error('Engine is not started'); }
}
