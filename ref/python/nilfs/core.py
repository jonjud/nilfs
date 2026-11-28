"""NILFS core in Python. Same contract as ref/js (see docs/SPEC.md). Zero dependencies."""

PHASES = ["init", "fixed", "update", "late", "render"]


class World:
    def __init__(self):
        self._next = 1
        self._alive = set()
        self._stores = {}   # component name -> {entity id: data}
        self._doomed = set()

    def create(self, components=None):
        eid = self._next
        self._next += 1
        self._alive.add(eid)
        for name, data in (components or {}).items():
            self.add(eid, name, data)
        return eid

    def is_alive(self, eid):
        return eid in self._alive

    def destroy(self, eid):
        if eid in self._alive:
            self._doomed.add(eid)

    def flush(self):
        for eid in self._doomed:
            for store in self._stores.values():
                store.pop(eid, None)
            self._alive.discard(eid)
        self._doomed.clear()

    def add(self, eid, name, data=None):
        if eid not in self._alive:
            raise ValueError(f"entity {eid} is not alive")
        self._stores.setdefault(name, {})[eid] = {} if data is None else data

    def get(self, eid, name):
        return self._stores.get(name, {}).get(eid)

    def has(self, eid, name):
        return eid in self._stores.get(name, {})

    def remove(self, eid, name):
        self._stores.get(name, {}).pop(eid, None)

    def query(self, *names):
        if not names:
            return sorted(self._alive)
        stores = [self._stores.get(n) for n in names]
        if any(s is None for s in stores):
            return []
        smallest = min(stores, key=len)
        return sorted(e for e in smallest if all(e in s for s in stores))


class EventBus:
    """emit() queues, flush() delivers. Events emitted during delivery wait for the next flush."""

    def __init__(self):
        self._handlers = {}
        self._queue = []

    def on(self, type_, fn):
        self._handlers.setdefault(type_, []).append(fn)
        return lambda: self.off(type_, fn)

    def off(self, type_, fn):
        self._handlers[type_] = [f for f in self._handlers.get(type_, []) if f is not fn]

    def emit(self, type_, payload=None):
        self._queue.append((type_, payload))

    def flush(self):
        batch, self._queue = self._queue, []
        for type_, payload in batch:
            for fn in list(self._handlers.get(type_, [])):
                fn(payload)


class Engine:
    def __init__(self, fixed_delta=1 / 60, max_frame=0.25):
        self.fixed_delta = fixed_delta
        self.max_frame = max_frame
        self.world = World()
        self.events = EventBus()
        self.services = {}
        self.modules = {}
        self.time = {"dt": 0.0, "elapsed": 0.0, "tick": 0, "alpha": 0.0}
        self._systems = []
        self._seq = 0
        self._acc = 0.0
        self._inited = False

    def use(self, mod):
        """mod: object with .name, optional .requires (list), .install(engine)."""
        if mod.name in self.modules:
            raise ValueError(f"module '{mod.name}' already installed")
        for dep in getattr(mod, "requires", []):
            if dep not in self.modules:
                raise ValueError(f"module '{mod.name}' requires '{dep}'")
        mod.install(self)
        self.modules[mod.name] = mod
        return self

    def add_system(self, name, run, phase="update", order=0):
        if phase not in PHASES:
            raise ValueError(f"unknown phase '{phase}'")
        self._systems.append((order, self._seq, name, phase, run))
        self._seq += 1
        self._systems.sort(key=lambda s: (s[0], s[1]))
        return self

    def remove_system(self, name):
        self._systems = [s for s in self._systems if s[2] != name]

    def tick(self, frame_dt):
        dt = min(frame_dt, self.max_frame)
        if not self._inited:
            self._inited = True
            self._run("init", 0.0)
        self._acc += dt
        steps = 0
        while self._acc >= self.fixed_delta:
            self._run("fixed", self.fixed_delta)
            self._acc -= self.fixed_delta
            self.time["tick"] += 1
            steps += 1
        self.time["elapsed"] += dt
        self.time["alpha"] = self._acc / self.fixed_delta
        for phase in ("update", "late", "render"):
            self._run(phase, dt)
        return steps

    def _run(self, phase, dt):
        self.time["dt"] = dt
        for _, _, _, p, run in list(self._systems):
            if p == phase:
                run(self)
        self.events.flush()
        self.world.flush()
