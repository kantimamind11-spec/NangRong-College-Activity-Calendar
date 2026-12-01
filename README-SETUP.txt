NANGRONG ACTIVITY CALENDAR
ระบบลงทะเบียนเพื่อดูปฏิทินกิจกรรมวิทยาลัยเทคนิคนางรอง

เริ่มต้นใช้งาน
1. ติดตั้ง Node.js LTS
2. เปิดโฟลเดอร์นี้ใน Visual Studio Code
3. เปิด Terminal แล้วรัน: npm install
4. สร้างโปรเจกต์ Supabase
5. เปิด SQL Editor แล้วรันไฟล์ supabase-schema.sql
6. คัดลอก Project URL และ Publishable Key จาก Supabase
7. นำไปใส่ในไฟล์ .env
8. ใน Supabase Authentication ตั้งค่า Email confirmation ตามต้องการ
9. รันคำสั่ง: npm run dev
10. เปิด URL ที่ Vite แสดงใน Terminal (โดยปกติ http://localhost:5173)

กำหนดผู้ดูแลระบบ
หลังสมัครบัญชีผู้ใช้ที่จะเป็นผู้ดูแลแล้ว ให้เปิด SQL Editor และรันคำสั่งนี้
โดยเปลี่ยนอีเมลเป็นอีเมลของบัญชีผู้ดูแล:

UPDATE public.profiles
SET role = 'admin'
WHERE id = (
  SELECT id FROM auth.users
  WHERE email = 'admin@example.com'
);

หมายเหตุด้านความปลอดภัย
- ห้ามนำ Secret Key หรือ Service Role Key มาใส่ในไฟล์ฝั่งหน้าเว็บ
- ใช้เฉพาะ Publishable Key (หรือ Anon Key แบบเดิม) กับ VITE_SUPABASE_ANON_KEY
- ไฟล์ .env ถูกระบุไว้ใน .gitignore แล้ว ห้ามอัปโหลดขึ้น GitHub
- ระบบนี้เป็นโครงงานเริ่มต้น ควรทดสอบ RLS และการยืนยันอีเมลก่อนใช้งานจริง
