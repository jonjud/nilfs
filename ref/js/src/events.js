// NILFS EventBus: emit() queues, flush() delivers. Events emitted while delivering
// are held for the next flush (prevents infinite loops, keeps order predictable).
export class EventBus {
  #handlers = new Map();
  #queue = [];

  on(type, fn) {
    if (!this.#handlers.has(type)) this.#handlers.set(type, []);
    this.#handlers.get(type).push(fn);
    return () => this.off(type, fn);
  }

  off(type, fn) {
    const list = this.#handlers.get(type);
    if (list) this.#handlers.set(type, list.filter((f) => f !== fn));
  }

  emit(type, payload) { this.#queue.push({ type, payload }); }

  flush() {
    const batch = this.#queue;
    this.#queue = [];
    for (const { type, payload } of batch)
      for (const fn of [...(this.#handlers.get(type) ?? [])]) fn(payload);
  }
}
