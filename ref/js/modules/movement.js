// Example module: moves every entity that has { position, velocity }.
export const movement = {
  name: 'movement',
  install(engine) {
    engine.addSystem({
      name: 'movement',
      phase: 'fixed',
      run({ world, time }) {
        for (const id of world.query('position', 'velocity')) {
          const p = world.get(id, 'position');
          const v = world.get(id, 'velocity');
          p.x += v.x * time.dt;
          p.y += v.y * time.dt;
        }
      },
    });
  },
};
