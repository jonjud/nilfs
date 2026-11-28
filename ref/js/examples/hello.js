import { Engine, loadScene } from '../src/index.js';
import { movement } from '../modules/movement.js';
import { runHeadless } from '../host/headless.js';

const engine = new Engine().use(movement);

const names = loadScene(engine, {
  entities: [
    { name: 'ball', components: { position: { x: 0, y: 0 }, velocity: { x: 60, y: 30 } } },
  ],
});

// Your game code is just systems. This one prints the ball once per second.
engine.addSystem({
  name: 'log',
  phase: 'render',
  run({ world, time }) {
    if (time.tick % 60 === 0 && time.tick > 0) {
      const p = world.get(names.ball, 'position');
      console.log(`t=${time.elapsed.toFixed(2)}s ball=(${p.x.toFixed(1)}, ${p.y.toFixed(1)})`);
    }
  },
});

runHeadless(engine, { frames: 180 });
