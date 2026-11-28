# NILFS Core Specification v0.1

Language-neutral contract. An implementation is **conformant** if it passes every case in `spec/conformance/`. MUST / SHOULD / MAY follow RFC 2119. API naming (camelCase, snake_case) is per-language; behavior is not.

## 1. World
### 1.1 Entities
- An entity is a positive integer. The first id is `1`; each `create` returns previous + 1.
- Ids MUST NOT be reused, even after destruction.
### 1.2 Components
- Plain data identified by a string name; at most one per name per entity.
- `add` on a non-alive entity MUST fail. Adding an existing name replaces its data.
- `get` returns the data or *absent* (null/None/nil). `remove` of a missing component is a no-op.
### 1.3 Destruction
- `destroy(entity)` marks for removal; the entity MUST remain alive and queryable until `flush()`.
- `flush()` removes marked entities and all their components. Destroying a dead entity is a no-op.
### 1.4 Queries
- `query(names...)` returns ids of alive entities having **every** named component, in **ascending id order**. Unknown name → empty. Zero names → all alive.

## 2. Events
- `emit` appends to a queue and MUST NOT call handlers immediately.
- `flush` delivers events queued when it began, in emit order; handlers run in subscription order.
- Events emitted during `flush` are delivered on the **next** flush. `on` returns an unsubscribe function.

## 3. Scheduler
### 3.1 Systems
`name`, `phase`, `order` (default 0), `run(engine)`. Within a phase: ascending `order`, ties by **registration order**.
### 3.2 Phases
Order per tick: `init`, `fixed`, `update`, `late`, `render`.
- `init`: once, on first tick, before other phases, `dt = 0`.
- `fixed`: zero or more times, `dt = fixedDelta`.
- `update`/`late`/`render`: once each, `dt` = clamped frame time.
- After **every run of every phase**: flush events, then flush world.
### 3.3 Fixed timestep
```
dt = min(frameDt, maxFrame); acc += dt
while acc >= fixedDelta: run 'fixed'; acc -= fixedDelta; time.tick += 1
time.elapsed += dt; time.alpha = acc / fixedDelta
```
`tick` returns the number of fixed steps run. Conformance cases use dyadic fractions so results are exact in binary floating point; implementations MAY use integer time internally if step counts match.

## 4. Modules
`name` (unique), optional `requires`, `install(engine)`. `use` MUST fail if already installed or a requirement is missing; `install` runs once.

## 5. Time object
`time = { dt, elapsed, tick, alpha }`, readable by systems.

## 6. Scenes
JSON per `spec/schemas/scene.schema.json`. Loading creates one entity per item, in order, adding each component. Named entities are returned by the loader.

## 7. Host contract
A host calls `tick(frameDt)` in seconds. Hosts own windowing, real time and input. The core MUST NOT depend on any host API.

## 8. Extending
Propose behavior here, add conformance cases, then implement.
