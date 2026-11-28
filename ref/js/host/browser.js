// Host adapter: browser loop. Call start(engine) from your page.
export function start(engine) {
  let last = performance.now();
  const frame = (now) => {
    engine.tick((now - last) / 1000);
    last = now;
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
