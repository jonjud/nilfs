# Port NILFS ไปภาษาอื่น

เป้าหมาย: core ภาษาใหม่ที่ **ผ่าน conformance suite เดิมทุกเคส** ใช้เวลาหลักชั่วโมงถ้าภาษาคุ้นมือ

## ขั้นตอน
1. อ่าน `docs/SPEC.md` (หน้าเดียว)
2. เปิด `ref/js/src/` หรือ `ref/python/nilfs/core.py` เป็นต้นแบบ
3. ทำตามลำดับ: `World` → `EventBus` → `Engine` → ตัวรัน conformance (อ่าน JSON ใน `spec/conformance/` แล้วเรียก API ตาม `suite`; ดู `ref/js/test/conformance.js`)
4. ผ่านครบแล้วเพิ่มโฟลเดอร์ `ref/<ภาษา>/` และ job ใน `.github/workflows/ci.yml`

## รูปแบบเคส
| suite | ฟิลด์ | ความหมาย |
|---|---|---|
| `ecs` | `steps[]` | `create/add/remove/destroy/flush/alive/get/query` พร้อม `expect` |
| `timestep` | `fixedDelta, maxFrame, frames[], expectFixedTicks[]` | ป้อน frame time ตรวจจำนวน fixed step |
| `phases` | `systems[], ticks[], expectLog[][]` | ลงทะเบียน system แล้ว tick ตรวจลำดับ |

## คำแนะนำตามภาษา
| ภาษา | Component store | หมายเหตุ |
|---|---|---|
| C / C++ / Zig | array ต่อ component + sparse set | `uint32` เป็น id; destroy เป็น deferred อยู่แล้ว กัน iterator invalidation |
| Rust | `Vec<Option<T>>` หรือ sparse set | `query` คืน id แล้วยืมทีละตัวเลี่ยง borrow ชนกัน |
| C# | `Dictionary<int,T>` | ใช้ `struct` ลด GC |
| Go | `map[int]T` หรือ slice | generics ต่อ component |
| Lua | table ต่อ component | เหมาะเป็น scripting layer ฝังใน core ภาษาอื่น |

## กฎทอง
- ห้ามใส่พฤติกรรมที่ spec ไม่พูดถึงใน core — ทำเป็น module
- ห้ามให้ core พึ่ง API ของ OS/หน้าต่าง/กราฟิก
- spec กำกวม? เปิด issue พร้อมเสนอเคสเทสต์
