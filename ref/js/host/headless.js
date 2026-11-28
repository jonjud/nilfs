// Host adapter: runs the engine with no window, at a fixed frame time.
// A host's only job is to call engine.tick(dt) with real (or simulated) time.
export function runHeadless(engine, { frames = 60, dt = 1 / 60 } = {}) {
  for (let i = 0; i < frames; i++) engine.tick(dt);
}
