# ปรับแต่งให้เป็นของสตูดิโอคุณ

| ระดับ | ทำอะไร | แตะ core ไหม |
|---|---|---|
| **A. เพิ่ม Module** | เขียน system + service ติดด้วย `engine.use()` | ไม่ |
| **B. ปรับ Core** | เปลี่ยน storage, เพิ่ม phase, เปลี่ยน scheduler | ใช่ — แก้ spec + conformance ตาม |
| **C. เขียน Core ใหม่** | port เป็นภาษาของทีม | ใช่ — ดู `PORTING.md` |

ส่วนใหญ่จบที่ระดับ A

## ตัวอย่าง Module
```js
export const health = {
  name: 'health',
  install(engine) {
    engine.addSystem({
      name: 'health.death', phase: 'update',
      run({ world, events }) {
        for (const id of world.query('health')) {
          if (world.get(id, 'health').hp <= 0) { events.emit('died', { id }); world.destroy(id) }
        }
      }
    })
  }
}
```
ตั้งชื่อ system เป็น `module.ชื่อ`, ของใช้ร่วมเก็บใน `engine.services`, สื่อสารข้าม module ด้วย events

## สูตรที่พบบ่อย
- **เปลี่ยน fixed step**: `new Engine({ fixedDelta: 1 / 120 })`
- **เพิ่ม phase** (เช่น `ai`): เพิ่มใน `PHASES` + เพิ่มเคสใน `phases.json`
- **เปลี่ยน storage เป็น array/SoA**: แก้เฉพาะ `world.*` — conformance เช็กว่าไม่พัง
- **ตัด events ทิ้ง**: ลบ `events.*` และ flush ใน `Engine` (ระวัง spec §2)
- **ใส่ scripting**: ฝัง Lua/JS แล้วลงทะเบียนเป็น system ผ่าน module

## รักษา fork ให้ดี
1. เก็บ `spec/conformance/` ไว้เสมอ
2. เพิ่มเคสของสตูดิโอเป็นไฟล์ใหม่ เช่น `studio-*.json` (ต้องมี runner ของ `suite` นั้น)
3. ดึง upstream เป็นรอบ ๆ ด้วย `git merge upstream/main`
