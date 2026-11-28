# Architecture (อ่าน 10 นาที)

```
Host (browser / window / headless / test) ── tick(dt) ──▶ Engine
Engine = World (entities+components) · EventBus · Scheduler · Modules
Modules: [render] [physics] [audio] [your game]   ← ถอด/เปลี่ยน/เขียนใหม่ได้
```

## 5 แนวคิด

1. **Entity** – เลขจำนวนเต็ม (เริ่มที่ 1) ไม่มีข้อมูลในตัว
2. **Component** – ข้อมูลล้วนผูกกับ entity ด้วยชื่อ เช่น `position`, `health`
3. **System** – ฟังก์ชัน `run(engine)` ทำงานในแต่ละ phase; ตรรกะเกมอยู่ที่นี่
4. **Module** – ชุดของ system/service ติดตั้งผ่าน `engine.use(...)`
5. **Host** – ตัวขับลูป เรียก `tick(dt)` เท่านั้น

## หนึ่ง tick

```
init (ครั้งแรกครั้งเดียว) → fixed (0..n ครั้ง) → update → late → render
```
ท้ายทุก phase: ส่ง events ที่ค้าง แล้วลบ entity ที่ `destroy` ไว้

## ทำไมออกแบบแบบนี้

- **เบา**: ไม่มี reflection / code-gen / dependency
- **แรง**: query วนจาก store ที่เล็กที่สุด; เปลี่ยน storage เป็น array/SoA ได้โดยไม่แตะ API
- **ครบ**: ฟีเจอร์ที่ต้องการต่อเป็น module ได้ ไม่ต้องรอ core
- **ข้ามภาษา**: พฤติกรรมกำหนดด้วย spec + เทสต์ JSON

## ตั้งใจไม่ใส่ใน core

การวาด, ฟิสิกส์, เสียง, input, asset loading, networking — เป็น module ทั้งหมด
