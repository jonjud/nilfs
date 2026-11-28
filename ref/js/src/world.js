// NILFS World: entities are integers, components are plain data stored by name.
// Rules (see docs/SPEC.md): ids start at 1, never reused; query() is ascending by id;
// destroy() is deferred until flush().
export class World {
  #next = 1;
  #alive = new Set();
  #stores = new Map(); // componentName -> Map(entityId -> data)
  #doomed = new Set();

  create(components = {}) {
    const id = this.#next++;
    this.#alive.add(id);
    for (const [name, data] of Object.entries(components)) this.add(id, name, data);
    return id;
  }

  isAlive(id) { return this.#alive.has(id); }

  destroy(id) { if (this.#alive.has(id)) this.#doomed.add(id); }

  flush() {
    for (const id of this.#doomed) {
      for (const store of this.#stores.values()) store.delete(id);
      this.#alive.delete(id);
    }
    this.#doomed.clear();
  }

  add(id, name, data = {}) {
    if (!this.#alive.has(id)) throw new Error(`entity ${id} is not alive`);
    let store = this.#stores.get(name);
    if (!store) this.#stores.set(name, (store = new Map()));
    store.set(id, data);
    return this;
  }

  get(id, name) { return this.#stores.get(name)?.get(id); }
  has(id, name) { return this.#stores.get(name)?.has(id) ?? false; }
  remove(id, name) { this.#stores.get(name)?.delete(id); }

  query(...names) {
    if (names.length === 0) return [...this.#alive].sort((a, b) => a - b);
    const stores = names.map((n) => this.#stores.get(n));
    if (stores.some((s) => !s)) return [];
    stores.sort((a, b) => a.size - b.size); // iterate the smallest store
    const out = [];
    for (const id of stores[0].keys()) if (stores.every((s) => s.has(id))) out.push(id);
    return out.sort((a, b) => a - b);
  }
}
