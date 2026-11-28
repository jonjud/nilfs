# NILFS

> Game engine scaffold ที่ **เล็ก เร็ว ครบ เรียนง่าย แก้ง่าย** — เขียนใหม่ได้ทุกภาษา
>
> A tiny, language-agnostic game engine scaffold. Take it, bend it, make it yours.

NILFS ไม่ใช่ engine สำเร็จรูปที่ต้องแบกทั้งก้อน แต่เป็น **โครงกระดูก (scaffold)** ที่ประกอบด้วย 3 อย่าง:

1. **Spec** (`docs/SPEC.md`) – สัญญากลางที่ไม่ผูกกับภาษาใด ๆ ว่า engine ต้องทำงานยังไง
2. **Conformance suite** (`spec/conformance/*.json`) – เทสต์เป็น JSON ใช้ได้กับทุกภาษา ถ้าผ่านครบ = ทำถูกตาม spec
3. **Reference cores** – ตัวอย่างจริงที่รันได้ ภาษาละไม่กี่ร้อยบรรทัด ไม่มี dependency (`ref/js`, `ref/python`)

สตูดิโอจะ fork ไปใช้, ตัด, เปลี่ยน, หรือเขียน core ใหม่ในภาษาที่ทีมถนัด (C++, Rust, C#, Go, Zig, Lua ...) แล้วเช็กด้วย conformance suite ชุดเดิมได้เลย

## ปรัชญา

| หลักการ | ความหมาย |
|---|---|
| **Core เล็กจนอ่านจบในครั้งเดียว** | Core ทั้งหมด ~200 บรรทัดต่อภาษา |
| **ทุกอย่างที่เกินนั้นคือ Module** | render, physics, audio, input ถอด/เปลี่ยนได้ ไม่มีของฝังตาย |
| **ข้อมูลล้วน (data-first)** | Entity = เลขจำนวนเต็ม, Component = ข้อมูลเฉย ๆ, Scene = JSON |
| **กำหนดผลลัพธ์ได้ (deterministic)** | Fixed timestep + ลำดับ system ที่ชัดเจน → replay / netcode ทำง่าย |
| **Spec ก่อนโค้ด** | โค้ดเปลี่ยนภาษาได้ แต่ spec และเทสต์อยู่ |

## เริ่มใน 30 วินาที

```bash
# JavaScript (Node 18+)
cd ref/js
npm test      # รัน conformance suite
npm start     # รันตัวอย่างลูกบอล

# Python (3.9+)
cd ref/python
python run_conformance.py
```

## ลองเล่นเลย

```bash
cd ref/js && npm run demo
# เปิด http://localhost:8000/examples/dodge/   (เกมหลบบล็อก เขียนด้วย module เดียว)
```

## หน้าตาของโค้ด

```js
import { Engine, loadScene } from './src/index.js'
import { movement } from './modules/movement.js'

const engine = new Engine().use(movement)

loadScene(engine, { entities: [
  { name: 'ball', components: { position: { x: 0, y: 0 }, velocity: { x: 60, y: 30 } } }
]})

engine.addSystem({
  name: 'hello',
  phase: 'update',
  run({ world, time }) { /* ตรรกะเกมของคุณ */ }
})

engine.tick(1 / 60) // host (เบราว์เซอร์/หน้าต่าง/headless) เป็นคนเรียกลูปนี้
```

## โครงสร้าง repo

```
docs/          สถาปัตยกรรม, SPEC, วิธี port, วิธีปรับแต่ง, roadmap
spec/
  schemas/     JSON Schema ของ scene
  conformance/ เทสต์ที่ไม่ผูกภาษา (ecs, timestep, phases)
ref/
  js/          reference core: JavaScript (ไม่ต้อง build)
  python/      reference core: Python (พิสูจน์ว่า port ได้)
```

## อ่านต่อ

- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) – ภาพรวม 10 นาที
- [`docs/SPEC.md`](docs/SPEC.md) – สัญญากลาง (ภาษาอังกฤษ เพื่อให้ implementer ทุกชาติใช้)
- [`docs/MODULES.md`](docs/MODULES.md) – module ที่มากับ v0.1 (input, render2d, movement) และเกมตัวอย่าง
- [`docs/PORTING.md`](docs/PORTING.md) – port ไปภาษาอื่นอย่างไร
- [`docs/CUSTOMIZING.md`](docs/CUSTOMIZING.md) – สตูดิโอปรับแต่งให้เป็นของตัวเอง
- [`docs/ROADMAP.md`](docs/ROADMAP.md) – สิ่งที่ยังไม่ทำ และจุดที่ชวนมาช่วย

## สถานะ

`v0.1` – scaffold ระยะเริ่มต้น: core (ECS, events, loop, modules, scenes) เสร็จและมีเทสต์ มี module `input`, `render2d`, `movement` และเกมตัวอย่าง Dodge ส่วน physics/audio ตั้งใจเว้นไว้เป็น module (ดู roadmap)

## License

MIT – ดู [`LICENSE`](LICENSE)
