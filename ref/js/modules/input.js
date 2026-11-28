// Input module: keyboard state + action map. Works headless too (press/release by hand).
// Usage: engine.use(input()); const inp = engine.services.get('input');
//        inp.bind('jump', ['Space','KeyW']); inp.attach(window) // in a browser
// Edge flags (pressed/released) are visible for the whole frame and cleared in 'late'.
export function input() {
  return {
    name: 'input',
    install(engine) {
      const down = new Set(), pressed = new Set(), released = new Set();
      const bindings = new Map();
      const keys = (a) => bindings.get(a) ?? [a];
      const api = {
        press(k) { if (!down.has(k)) { down.add(k); pressed.add(k); } },
        release(k) { if (down.delete(k)) released.add(k); },
        down: (k) => down.has(k),
        pressed: (k) => pressed.has(k),
        released: (k) => released.has(k),
        bind(action, list) { bindings.set(action, list); },
        action: (a) => keys(a).some((k) => down.has(k)),
        actionPressed: (a) => keys(a).some((k) => pressed.has(k)),
        axis: (neg, pos) => (api.action(pos) ? 1 : 0) - (api.action(neg) ? 1 : 0),
        attach(target) {
          const kd = (e) => { if (!e.repeat) api.press(e.code); };
          const ku = (e) => api.release(e.code);
          target.addEventListener('keydown', kd);
          target.addEventListener('keyup', ku);
          return () => { target.removeEventListener('keydown', kd); target.removeEventListener('keyup', ku); };
        },
      };
      engine.services.set('input', api);
      engine.addSystem({
        name: 'input.clear', phase: 'late', order: 1e9,
        run() { pressed.clear(); released.clear(); },
      });
    },
  };
}
