// Data-driven scenes: see spec/schemas/scene.schema.json.
// Returns { entityName: id } for entities that have a "name".
export function loadScene(engine, scene) {
  const names = {};
  for (const e of scene.entities ?? []) {
    const id = engine.world.create(e.components ?? {});
    if (e.name) names[e.name] = id;
  }
  return names;
}
