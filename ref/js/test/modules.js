// Tests for input, render2d and the dodge example (headless, no browser needed).
import assert from 'node:assert/strict';
import { Engine } from '../src/index.js';
import { movement } from '../modules/movement.js';
import { input } from '../modules/input.js';
import { render2d } from '../modules/render2d.js';
import { dodge } from '../examples/dodge/dodge.js';

const ok = (n) => console.log(`ok  modules: ${n}`);

// --- input
{
  const e = new Engine().use(input());
  const inp = e.services.get('input');
  inp.bind('left', ['ArrowLeft', 'KeyA']);
  inp.press('KeyA');
  assert.equal(inp.action('left'), true);
  assert.equal(inp.pressed('KeyA'), true);
  assert.equal(inp.axis('left', 'right'), -1);
  e.tick(1 / 60);
  assert.equal(inp.pressed('KeyA'), false, 'edge cleared after frame');
  assert.equal(inp.down('KeyA'), true, 'still held');
  inp.release('KeyA');
  assert.equal(inp.action('left'), false);
  ok('input: bindings, axis, edge flags');
}

// --- render2d with a fake canvas context
{
  const calls = [];
  const ctx = new Proxy({}, {
    get: (_, k) => (k === 'fillStyle' ? undefined : (...a) => calls.push([k, ...a])),
    set: (_, k, v) => { calls.push(['set:' + k, v]); return true; },
  });
  const e = new Engine().use(render2d({ ctx, width: 100, height: 100 }));
  e.world.create({ position: { x: 50, y: 50 }, sprite: { shape: 'rect', w: 10, h: 10, color: 'top', z: 5 } });
  e.world.create({ position: { x: 20, y: 20 }, sprite: { shape: 'rect', w: 4, h: 4, color: 'bottom', z: 0 } });
  e.services.get('camera').x = 10;
  e.tick(1 / 60);
  const rects = calls.filter((c) => c[0] === 'fillRect');
  assert.deepEqual(rects[0], ['fillRect', 0, 0, 100, 100], 'background first');
  assert.deepEqual(rects[1], ['fillRect', 8, 18, 4, 4], 'low z first, camera applied');
  assert.deepEqual(rects[2], ['fillRect', 35, 45, 10, 10]);
  ok('render2d: z order, camera offset');
}

// --- dodge: deterministic given seed + inputs
function play(seed) {
  const noCtx = new Proxy({}, { get: () => () => {}, set: () => true });
  const e = new Engine()
    .use(movement).use(input())
    .use(render2d({ ctx: noCtx, width: 480, height: 640 }))
    .use(dodge({ seed }));
  const inp = e.services.get('input');
  for (let f = 0; f < 900; f++) {
    if (f === 100) inp.press('ArrowLeft');
    if (f === 300) { inp.release('ArrowLeft'); inp.press('ArrowRight'); }
    e.tick(1 / 60);
  }
  const snap = e.world.query('position').map((id) => [id, e.world.get(id, 'position')]);
  return { snap: JSON.stringify(snap), state: { ...e.services.get('dodge') } };
}
{
  const a = play(42), b = play(42), c = play(7);
  assert.equal(a.snap, b.snap, 'same seed + inputs => identical world');
  assert.notEqual(a.snap, c.snap, 'different seed => different world');
  assert.ok(a.snap.length > 200, 'enemies were spawned');
  ok('dodge: deterministic replay, seed matters');
}
console.log('\nmodule tests passed');
