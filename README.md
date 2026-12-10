# ระบบจัดการถอนรายวิชา | มหาวิทยาลัยแม่โจ้ (Maejo University Course Drop System)

เว็บแอปพลิเคชันสำหรับนักศึกษามหาวิทยาลัยแม่โจ้ ใช้สำหรับบันทึกรายวิชาที่ลงทะเบียนเรียน จำลองการถอนรายวิชา (**Drop / W**) ตรวจสอบผลกระทบต่อเกรดเฉลี่ยสะสม (**GPA**) และภาระหน่วยกิตต่อภาคเรียนแบบเรียลไทม์ พร้อมออกแบบรองรับทั้ง **Desktop (12-Column Bento)** และ **Mobile (2-Screen Native App UX)**

---

## ตัวอย่างหน้าจอจริง (Screenshots & UX/UI Showcase)

### 1. เวอร์ชัน Desktop (1280×800 — 12-Column Bento Layout)

![Desktop View - Maejo University Course Drop System](./docs/screenshots/desktop_view.png)

- **Glassmorphism Navbar & Segmented Pill:** แถบนำทางด้านบนโปร่งแสง แสดงโลโก้ทางการของมหาวิทยาลัยแม่โจ้ คู่กับเมนูแบบ Segmented Pill ที่มี Badge บอกจำนวนวิชาที่ลงทะเบียนและถอนแล้ว
- **Cinematic Photo Hero Banner:** ใช้ภาพถ่ายอาคารมหาวิทยาลัยแม่โจ้แบบ Photorealistic เต็มเฟรม ซ้อนด้วย Emerald Gradient Scrim จากซ้ายไปขวา เพื่อให้อ่านข้อความและกดปุ่ม CTA ได้ชัดเจน 100%
- **Bento Grid 8 : 4 คอลัมน์:**
  - **ฝั่งซ้าย (8 คอลัมน์):** โฟกัสที่การทำงาน (ฟอร์มเพิ่มรายวิชา + รายวิชาที่ลงทะเบียน)
  - **ฝั่งขวา (4 คอลัมน์, Sticky):** แสดง **Radial GPA Progress Ring** (วงแหวนกราฟ GPA ไล่เฉดสีเขียว–ทอง) ที่เลื่อนตามสายตาตลอดเวลา ทำให้เห็นการเปลี่ยนแปลงของ GPA ทันที

---

### 2. เวอร์ชัน Mobile (390×844 — 2-Screen Native App UX)

ออกแบบสถาปัตยกรรมข้อมูลใหม่สำหรับมือถือโดยเฉพาะ แบ่งออกเป็น **2 หน้าจอหลัก** สลับผ่าน **Fixed Bottom Navigation Bar** เพื่อลดการเลื่อนยาวและใช้งานง่ายด้วยมือเดียว:

<table>
  <tr>
    <th align="center">หน้าแรก (Hero Banner + ฟอร์มเพิ่มรายวิชา)</th>
    <th align="center">หน้าสรุป (GPA Dashboard + รายวิชาลงทะเบียน + ถอนแล้ว)</th>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="./docs/screenshots/mobile_screen1_home.png" alt="Mobile Screen 1 - Home" width="320" />
    </td>
    <td align="center" width="50%">
      <img src="./docs/screenshots/mobile_screen2_summary.png" alt="Mobile Screen 2 - Summary & Courses" width="320" />
    </td>
  </tr>
</table>

- **Compact Sticky Mobile Header:** โลโก้มหาวิทยาลัยแม่โจ้ ชื่อระบบ ปุ่มกระดิ่งแจ้งเตือนสถานะ GPA/วิชา และปุ่มเมนูขนาด ≥ 44px
- **Screen 1 (หน้าหลัก):** Hero Banner พอดีจอมือถือ พร้อมปุ่ม CTA 2 คอลัมน์ และฟอร์มเพิ่มรายวิชาแบบ 1 คอลัมน์เต็มความกว้าง (พับเก็บ/ขยายได้)
- **Screen 2 (หน้าสรุป):** ย้าย **GPA Dashboard** ขึ้นไว้ด้านบนสุด ตามด้วยการ์ดรายวิชาที่ลงทะเบียน (มีปุ่มแว่นขยายเปิดช่องค้นหา + ดรอปดาวน์เลือกเกรดแบบ **4×2 Popover Grid** ที่ Auto-flip ขึ้นด้านบนไม่ทับ Footer) และการ์ดรายวิชาที่ถอนแล้ว (`W`)
- **Fixed Bottom Navigation & Safe Area:** แถบเมนู 4 ปุ่มด้านล่างพร้อมพื้นหลัง Active สีเขียวอ่อน รองรับ `env(safe-area-inset-bottom)` และป้องกัน Horizontal Scroll (`overflow-x: hidden`)

---

## ฟีเจอร์หลัก (Core Features)

- **เพิ่มรายวิชา (Add Course):** รหัสวิชา, ชื่อวิชา (ไทย/อังกฤษ), อาจารย์ผู้สอน, ปุ่มเลือกหน่วยกิต (`1–4 นก.`) และเลือกเกรด พร้อมตรวจสอบรหัสวิชาซ้ำ
- **คำนวณ GPA และภาระหน่วยกิตแบบเรียลไทม์:** คำนวณตามเกณฑ์ 4.00 (`A=4.0` ถึง `F=0.0`) แสดงสถานะทางวิชาการ (เกียรตินิยม / ดี / ปกติ / ควรระวังเมื่อ `< 2.00`) และแถบภาระหน่วยกิตต่อ 22 หน่วยกิต
- **เปลี่ยนเกรดทันทีในการ์ด (Inline Grade Switcher):** เปลี่ยนเกรดผ่าน Popover Grid 4×2 เพื่อจำลองผลลัพธ์ GPA ได้ทันที
- **ถอนรายวิชาพร้อมระบุเหตุผล (Drop Modal):** ยืนยันการถอนและเลือกเหตุผล ย้ายรายวิชาไปหมวดถอนแล้ว (`W`) พร้อมบันทึกเวลาที่ถอน
- **กู้คืนและจัดการประวัติ (Restore / Delete):** กู้คืนรายวิชาที่ถอนกลับมาคำนวณ GPA ได้ตลอดเวลา หรือลบออกจากประวัติ
- **จัดเก็บข้อมูลอัตโนมัติ (`localStorage`):** ข้อมูลไม่หายเมื่อรีเฟรชหน้าเว็บ พร้อมปุ่มโหลดรายวิชาตัวอย่าง 4 วิชาเพื่อทดลองใช้งาน

---

## เทคโนโลยีที่ใช้ (Tech Stack)

| หมวดหมู่ | เทคโนโลยี |
| :--- | :--- |
| **Framework** | React 19 + TypeScript |
| **Build Tool** | Vite 7 |
| **Styling** | Tailwind CSS v4 (Custom MJU Theme Tokens) |
| **State Management** | Zustand (`src/store/CourseStore.ts`) |
| **Typography** | Google Fonts (`Prompt` + `Inter`) |

---

## ระบบการออกแบบ (Design System)

| องค์ประกอบ | ค่าสี / มาตรฐาน | การใช้งาน |
| :--- | :--- | :--- |
| **Primary Green** | `#006837` / `#004B27` / `#022C18` | อัตลักษณ์มหาวิทยาลัยแม่โจ้ ปุ่มหลัก และ Hero Scrim |
| **Accent Gold** | `#E5B22C` / `#B88714` | ปุ่ม CTA เส้นขอบ Hero แถบภาระหน่วยกิต และหมวดถอนวิชา |
| **Semantic Colors** | เขียว (`A–B+`), ฟ้าอมเขียว (`B–C+`), เหลือง (`C–D+`), แดง (`D–F` / ถอน) | แยกความหมายระดับเกรดและปุ่มอันตรายอย่างชัดเจน |
| **Touch Targets** | ขั้นต่ำ `44×44px` | รองรับการใช้งานด้วยนิ้วบนหน้าจอมือถือ |
| **Mobile Modals** | Bottom Sheet (`rounded-t-[28px]`) | เลื่อนขึ้นจากขอบล่าง กดยืนยัน/ยกเลิกง่ายด้วยมือเดียว |

---

## การติดตั้งและรันโปรเจกต์ (Getting Started)

```bash
# 1. ติดตั้ง Dependencies
npm install

# 2. รันเซิร์ฟเวอร์สำหรับพัฒนา (http://localhost:5173)
npm run dev

# 3. Build สำหรับ Production
npm run build
```
