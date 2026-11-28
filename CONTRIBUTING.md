# Contributing

ยินดีรับทุกอย่าง ตั้งแต่แก้คำผิดจนถึง port ภาษาใหม่

## กฎสามข้อ

1. **Spec นำหน้าโค้ด** – ถ้าจะเปลี่ยนพฤติกรรม ให้แก้ `docs/SPEC.md` และเพิ่ม/แก้เคสใน `spec/conformance/` ก่อน
2. **Core ต้องเล็ก** – ถ้าฟีเจอร์ไม่จำเป็นกับทุกเกม ให้ทำเป็น module
3. **ทุก reference core ต้องผ่าน conformance suite ชุดเดียวกัน**

## ก่อนเปิด PR

```bash
(cd ref/js && npm test)
(cd ref/python && python run_conformance.py)
```
