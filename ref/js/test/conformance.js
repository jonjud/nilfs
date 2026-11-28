// Runs every JSON case in spec/conformance against this implementation.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Engine } from '../src/index.js';

const dir = fileURLToPath(new URL('../../../spec/conformance/', import.meta.url));
let passed = 0;

function runEcs(c) {
  const { world } = new Engine();
  for (const s of c.steps) {
    switch (s.op) {
      case 'create': assert.equal(world.create(), s.expect); break;
      case 'add': world.add(s.entity, s.component, s.data); break;
      case 'remove': world.remove(s.entity, s.component); break;
      case 'destroy': world.destroy(s.entity); break;
      case 'flush': world.flush(); break;
      case 'alive': assert.equal(world.isAlive(s.entity), s.expect); break;
      case 'get': assert.deepEqual(world.get(s.entity, s.component) ?? null, s.expect); break;
      case 'query': assert.deepEqual(world.query(...s.with), s.expect); break;
      default: throw new Error(`unknown op ${s.op}`);
    }
  }
}

function runTimestep(c) {
  const e = new Engine({ fixedDelta: c.fixedDelta, maxFrame: c.maxFrame });
  assert.deepEqual(c.frames.map((dt) => e.tick(dt)), c.expectFixedTicks);
}

function runPhases(c) {
  const e = new Engine({ fixedDelta: c.fixedDelta });
  let log = [];
  for (const s of c.systems) e.addSystem({ ...s, run: () => log.push(s.name) });
  const out = c.ticks.map((dt) => { log = []; e.tick(dt); return log; });
  assert.deepEqual(out, c.expectLog);
}

const runners = { ecs: runEcs, timestep: runTimestep, phases: runPhases };

for (const f of readdirSync(dir).filter((f) => f.endsWith('.json')).sort()) {
  const suite = JSON.parse(readFileSync(dir + f, 'utf8'));
  for (const c of suite.cases) {
    runners[suite.suite](c);
    passed++;
    console.log(`ok  ${suite.suite}: ${c.name}`);
  }
}
console.log(`\n${passed} conformance cases passed`);
