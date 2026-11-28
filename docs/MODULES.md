# Modules ที่มากับ v0.1

Module คือออบเจ็กต์ `{ name, requires?, install(engine) }` — ดู `docs/CUSTOMIZING.md`

| Module | ไฟล์ | ทำอะไร | ต้องใช้ร่วมกับ |
|---|---|---|---|
| `movement` | `modules/movement.js` | ขยับ entity ที่มี `position` + `velocity` (phase `fixed`) | — |
| `input` | `modules/input.js` | คีย์บอร์ด, action map (`bind`), `axis`, edge `pressed/released` | — |
| `render2d` | `modules/render2d.js` | วาด `sprite` (rect/circle, `z`) และ `label` ลง Canvas 2D, มี `camera` | ctx แบบ Canvas 2D |
| `dodge` | `examples/dodge/dodge.js` | เกมตัวอย่างทั้งเกมเป็น module เดียว | `input`, `movement`, `render2d` |

## ลองเล่น Dodge ในเบราว์เซอร์

```bash
cd ref/js
npm run demo          # = python3 -m http.server 8000
# เปิด http://localhost:8000/examples/dodge/
```
ต้องเปิดผ่านเซิร์ฟเวอร์ (ดับเบิลคลิก index.html ตรง ๆ ไม่ได้ เพราะเบราว์เซอร์บล็อก ES module จาก file://)

## สิ่งที่ตัวอย่างนี้แสดงให้เห็น
- **เกมทั้งเกมคือ module เดียว**: สตูดิโอเอาไปแตกเป็นหลาย module ได้
- **render2d รับ ctx เข้ามา**: ไม่พึ่งเบราว์เซอร์ จึงเทสต์ headless ได้ และสลับเป็น WebGL/SDL ได้โดยเขียน module ใหม่ที่ใช้ `position` + `sprite` เหมือนกัน
- **Deterministic**: seed เดียวกัน + อินพุตเดียวกัน = โลกเหมือนกันทุกบิต (`test/modules.js` เช็กไว้) — พื้นฐานของ replay และ netcode
