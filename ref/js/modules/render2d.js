// render2d module: draws entities with { position, sprite } (and { position, label }).
// It only needs a Canvas-2D-like ctx (fillRect/arc/fillText...), so it also runs under test fakes.
//   sprite: { shape: 'rect'|'circle', w, h, r, color, z }
//   label:  { text, color, size, screen }   (screen:true ignores the camera -> HUD)
export function render2d({ ctx, width, height, background = '#111' }) {
  return {
    name: 'render2d',
    install(engine) {
      const camera = { x: 0, y: 0 };
      engine.services.set('camera', camera);
      engine.addSystem({
        name: 'render2d.draw', phase: 'render', order: 0,
        run({ world }) {
          ctx.fillStyle = background;
          ctx.fillRect(0, 0, width, height);
          const z = (id) => world.get(id, 'sprite').z ?? 0;
          const sprites = world.query('position', 'sprite').sort((a, b) => z(a) - z(b) || a - b);
          for (const id of sprites) {
            const p = world.get(id, 'position'), s = world.get(id, 'sprite');
            const x = p.x - camera.x, y = p.y - camera.y;
            ctx.fillStyle = s.color ?? '#fff';
            if (s.shape === 'circle') { ctx.beginPath(); ctx.arc(x, y, s.r ?? 8, 0, Math.PI * 2); ctx.fill(); }
            else ctx.fillRect(x - s.w / 2, y - s.h / 2, s.w, s.h);
          }
          for (const id of world.query('position', 'label')) {
            const p = world.get(id, 'position'), l = world.get(id, 'label');
            ctx.fillStyle = l.color ?? '#fff';
            ctx.font = `${l.size ?? 16}px monospace`;
            ctx.fillText(l.text, p.x - (l.screen ? 0 : camera.x), p.y - (l.screen ? 0 : camera.y));
          }
        },
      });
    },
  };
}
