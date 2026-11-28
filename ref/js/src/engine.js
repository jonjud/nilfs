import { World } from './world.js';
import { EventBus } from './events.js';

// Phases run in this order every tick. 'fixed' may run 0..n times per tick.
export const PHASES = ['init', 'fixed', 'update', 'late', 'render'];

export class Engine {
  #systems = [];
  #seq = 0;
  #acc = 0;
  #inited = false;

  constructor({ fixedDelta = 1 / 60, maxFrame = 0.25 } = {}) {
    this.fixedDelta = fixedDelta;
    this.maxFrame = maxFrame;
    this.world = new World();
    this.events = new EventBus();
    this.services = new Map(); // shared things: renderer, audio, input...
    this.modules = new Map();
    this.time = { dt: 0, elapsed: 0, tick: 0, alpha: 0 };
  }

  // A module is { name, requires?: string[], install(engine) }. Everything beyond
  // this file (render, physics, audio, ...) should be a module.
  use(mod) {
    if (this.modules.has(mod.name)) throw new Error(`module '${mod.name}' already installed`);
    for (const dep of mod.requires ?? [])
      if (!this.modules.has(dep)) throw new Error(`module '${mod.name}' requires '${dep}'`);
    mod.install(this);
    this.modules.set(mod.name, mod);
    return this;
  }

  // A system is { name, phase = 'update', order = 0, run(engine) }.
  addSystem({ name, phase = 'update', order = 0, run }) {
    if (!PHASES.includes(phase)) throw new Error(`unknown phase '${phase}'`);
    this.#systems.push({ name, phase, order, run, seq: this.#seq++ });
    this.#systems.sort((a, b) => a.order - b.order || a.seq - b.seq);
    return this;
  }

  removeSystem(name) { this.#systems = this.#systems.filter((s) => s.name !== name); }

  // Advance by one frame. Returns how many fixed steps ran.
  tick(frameDt) {
    const dt = Math.min(frameDt, this.maxFrame);
    if (!this.#inited) { this.#inited = true; this.#run('init', 0); }
    this.#acc += dt;
    let steps = 0;
    while (this.#acc >= this.fixedDelta) {
      this.#run('fixed', this.fixedDelta);
      this.#acc -= this.fixedDelta;
      this.time.tick++;
      steps++;
    }
    this.time.elapsed += dt;
    this.time.alpha = this.#acc / this.fixedDelta;
    this.#run('update', dt);
    this.#run('late', dt);
    this.#run('render', dt);
    return steps;
  }

  #run(phase, dt) {
    this.time.dt = dt;
    for (const s of [...this.#systems]) if (s.phase === phase) s.run(this);
    this.events.flush();
    this.world.flush();
  }
}
