# เปิดปุ่ม "อัปขึ้น GitHub" ใน LINE Card Builder

ทำครั้งเดียว ประมาณ 10 นาที เจ้าของ repo เท่านั้นที่ต้องทำ

## 1. สร้าง GitHub token แบบจำกัดสิทธิ์
1. github.com → รูปโปรไฟล์ → Settings → Developer settings → Personal access tokens → **Fine-grained tokens** → Generate new token
2. Repository access: **Only select repositories** → เลือก `line-assets`
3. Permissions → Repository permissions → **Contents: Read and write** (อย่างอื่นไม่ต้องเปิด)
4. ตั้งวันหมดอายุตามต้องการ แล้วกด Generate แล้วก๊อป token เก็บไว้ (จะเห็นครั้งเดียว)

## 2. สร้าง Apps Script
1. เปิด https://script.google.com → New project → ตั้งชื่อ `LINE Card Uploader`
2. ลบโค้ดเดิม แล้ววางโค้ดจากไฟล์ `Code.gs` ในโฟลเดอร์นี้ → กด Save
3. Project Settings (รูปเฟือง) → Script Properties → Add script property 2 ตัว
   - `GITHUB_TOKEN` = token จากข้อ 1
   - `PASSCODE` = รหัสผ่านทีมที่จะแจกให้คนอัปรูป (ตั้งให้เดายาก)
4. Deploy → New deployment → Select type: **Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**
5. กด Deploy → อนุญาตสิทธิ์ → ก๊อป **Web app URL** (ลงท้ายด้วย `/exec`)

## 3. เปิดปุ่มในหน้าเว็บ
แก้ไฟล์ `builder/config.js` ใส่ URL จากข้อ 2.5 ใน `window.UPLOAD_ENDPOINT`
(URL นี้ไม่ใช่ความลับ ห้ามใส่ token หรือรหัสผ่านทีมในไฟล์นี้)

## ความปลอดภัย
- token อยู่ใน Script Properties ของคุณเท่านั้น คนที่ใช้เว็บไม่เห็น
- คนที่ไม่มีรหัสผ่านทีม อัปรูปไม่ได้
- สคริปต์รับเฉพาะไฟล์ JPG ขนาดไม่เกิน 3 MB ตั้งชื่อไฟล์ใหม่พร้อมเวลาเสมอ จึงทับรูปเดิมไม่ได้ และเขียนลงโฟลเดอร์ `builder` หรือ `apps-script` ไม่ได้
- ถ้าอยากยกเลิกสิทธิ์: เปลี่ยน `PASSCODE` หรือลบ token ที่ GitHub
- repo เป็นสาธารณะ รูปทุกรูปที่อัปขึ้นมาใครมีลิงก์ก็เปิดดูได้
