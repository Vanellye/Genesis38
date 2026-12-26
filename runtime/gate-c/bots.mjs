const KINDS = new Set(['observer', 'quantum', 'language', 'integrity']);

/**
 * Bounded, deterministic worker-bot scheduler for evolving runtime workloads.
 * It schedules injected handlers; it does not create autonomous AI agents.
 */
export function createBotFleet({
  slots = { observer: 1, quantum: 1, language: 1, integrity: 1 },
  maxQueue = 32,
  maxActiveUnits = 16,
  maxTaskUnits = 8,
  handlers = {},
} = {}) {
  for (const kind of KINDS) {
    if (!Number.isInteger(slots[kind]) || slots[kind] < 0) {
      throw new TypeError(`slots.${kind} must be a non-negative integer`);
    }
    if (typeof handlers[kind] !== 'function') {
      throw new TypeError(`handler required for ${kind}`);
    }
  }
  if (!Number.isInteger(maxQueue) || maxQueue < 0 ||
      !Number.isInteger(maxActiveUnits) || maxActiveUnits < 1 ||
      !Number.isInteger(maxTaskUnits) || maxTaskUnits < 1 ||
      maxTaskUnits > maxActiveUnits) {
    throw new TypeError('invalid fleet resource limits');
  }

  let sequence = 0;
  let activeUnits = 0;
  let closed = false;
  const queue = [];
  const active = new Map();
  const activeByKind = Object.fromEntries([...KINDS].map(k => [k, 0]));

  function chooseNext() {
    queue.sort((a, b) => b.priority - a.priority || a.sequence - b.sequence);
    const index = queue.findIndex(item =>
      activeByKind[item.kind] < slots[item.kind] &&
      activeUnits + item.units <= maxActiveUnits
    );
    return index < 0 ? null : queue.splice(index, 1)[0];
  }

  function pump() {
    if (closed) return;
    while (true) {
      const item = chooseNext();
      if (!item) return;
      const controller = new AbortController();
      active.set(item.id, { item, controller });
      activeByKind[item.kind] += 1;
      activeUnits += item.units;
      Promise.resolve()
        .then(() => handlers[item.kind](item.payload, {
          signal: controller.signal,
          task: Object.freeze({ id: item.id, kind: item.kind, profile: item.profile,
            languageRevision: item.languageRevision, units: item.units }),
        }))
        .then(item.resolve, item.reject)
        .finally(() => {
          active.delete(item.id);
          activeByKind[item.kind] -= 1;
          activeUnits -= item.units;
          pump();
        });
    }
  }

  function submit(task) {
    if (closed) return Promise.reject(new Error('fleet closed'));
    if (!task || typeof task !== 'object' || !KINDS.has(task.kind)) {
      return Promise.reject(new TypeError('unsupported task kind'));
    }
    if (!slots[task.kind]) return Promise.reject(new Error(`no ${task.kind} worker slots`));
    const units = task.units ?? 1;
    const priority = task.priority ?? 0;
    if (!Number.isInteger(units) || units < 1 || units > maxTaskUnits ||
        !Number.isFinite(priority) || typeof task.id !== 'string' || !task.id ||
        typeof task.profile !== 'string' || !task.profile ||
        typeof task.languageRevision !== 'string' || !task.languageRevision) {
      return Promise.reject(new TypeError('invalid task envelope'));
    }
    if (active.has(task.id) || queue.some(item => item.id === task.id)) {
      return Promise.reject(new Error('duplicate task id'));
    }
    if (queue.length >= maxQueue) return Promise.reject(new Error('queue capacity exceeded'));
    return new Promise((resolve, reject) => {
      queue.push({ ...task, units, priority, sequence: sequence++, resolve, reject });
      pump();
    });
  }

  function cancel(id, reason = 'task cancelled') {
    const queuedIndex = queue.findIndex(item => item.id === id);
    if (queuedIndex >= 0) {
      const [item] = queue.splice(queuedIndex, 1);
      item.reject(new Error(reason));
      return true;
    }
    const running = active.get(id);
    if (running) {
      running.controller.abort(new Error(reason));
      return true;
    }
    return false;
  }

  function snapshot() {
    return Object.freeze({ closed, queued: queue.length, active: active.size,
      activeUnits, activeByKind: Object.freeze({ ...activeByKind }) });
  }

  function close(reason = 'fleet closed') {
    if (closed) return;
    closed = true;
    for (const item of queue.splice(0)) item.reject(new Error(reason));
    for (const { controller } of active.values()) controller.abort(new Error(reason));
  }

  return Object.freeze({ submit, cancel, snapshot, close });
}
