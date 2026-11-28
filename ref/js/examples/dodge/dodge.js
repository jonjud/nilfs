// "Dodge": the game as ONE module. Move with arrows/WASD, avoid falling blocks.
// All randomness comes from a seeded generator, so the same seed + same inputs
// always give the same game (deterministic -> replays, tests, netcode).
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function dodge({ width = 480, height = 640, seed = 1 } = {}) {
  return {
    name: 'dodge',
    requires: ['input', 'movement', 'render2d'],
    install(engine) {
      const { world } = engine;
      const rand = rng(seed);
      const inp = engine.services.get('input');
      inp.bind('left', ['ArrowLeft', 'KeyA']);
      inp.bind('right', ['ArrowRight', 'KeyD']);

      const state = { score: 0, best: 0, timer: 0 };
      engine.services.set('dodge', state);

      const player = world.create({
        position: { x: width / 2, y: height - 50 },
        sprite: { shape: 'rect', w: 40, h: 40, color: '#4af', z: 1 },
      });
      const hud = world.create({
        position: { x: 12, y: 26 },
        label: { text: '', size: 18, screen: true },
      });

      engine.addSystem({
        name: 'dodge.player', phase: 'fixed',
        run({ time }) {
          const p = world.get(player, 'position');
          p.x += inp.axis('left', 'right') * 320 * time.dt;
          p.x = Math.max(20, Math.min(width - 20, p.x));
        },
      });

      engine.addSystem({
        name: 'dodge.spawn', phase: 'fixed',
        run({ time }) {
          state.timer -= time.dt;
          if (state.timer > 0) return;
          state.timer = Math.max(0.15, 0.6 - state.score * 0.01);
          const size = 20 + rand() * 30;
          world.create({
            position: { x: size / 2 + rand() * (width - size), y: -size },
            velocity: { x: 0, y: 140 + rand() * 120 + state.score * 3 },
            sprite: { shape: 'rect', w: size, h: size, color: '#f66' },
            enemy: {},
          });
        },
      });

      engine.addSystem({
        name: 'dodge.collide', phase: 'fixed', order: 10, // after movement (order 0)
        run() {
          const pp = world.get(player, 'position'), ps = world.get(player, 'sprite');
          for (const id of world.query('enemy')) {
            const p = world.get(id, 'position'), s = world.get(id, 'sprite');
            if (p.y > height + 40) { world.destroy(id); state.score++; continue; }
            if (Math.abs(p.x - pp.x) < (s.w + ps.w) / 2 && Math.abs(p.y - pp.y) < (s.h + ps.h) / 2) {
              state.best = Math.max(state.best, state.score);
              state.score = 0;
              state.timer = 0.5;
              for (const e of world.query('enemy')) world.destroy(e);
              return;
            }
          }
        },
      });

      engine.addSystem({
        name: 'dodge.hud', phase: 'update',
        run() { world.get(hud, 'label').text = `score ${state.score}   best ${state.best}`; },
      });
    },
  };
}
