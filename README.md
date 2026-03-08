# 🧠 ระบบส่งเสริมสุขภาวะทางจิตของนักศึกษา
## Prince of Songkla University (PSU) Mental Health Promotion System

ระบบจัดการสุขภาวะทางจิตนักศึกษา มหาวิทยาลัยสงขลานครินทร์  
พัฒนาด้วย Next.js 14, Prisma ORM, MariaDB, MUI v6, Zod

---

## ✅ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14 (App Router), React 18, MUI v6 |
| Backend | Next.js API Routes |
| ORM | Prisma 5 |
| Database | MariaDB (MySQL compatible) |
| Auth | NextAuth.js v4 + PSU OAuth2/OIDC |
| Validation | Zod |
| Forms | React Hook Form + Zod resolver |
| Date | Day.js (Thai locale) |
| Charts | Recharts |
| Signature | react-signature-canvas |

---

## 🚀 การติดตั้งและรันระบบ

### 1. Clone โปรเจค

```bash
git clone <repo-url>
cd psu-mental-health
```

### 2. ติดตั้ง Dependencies

```bash
npm install
```

### 3. ตั้งค่า Environment Variables

```bash
cp .env.example .env
```

แก้ไขไฟล์ `.env`:

```env
# Database (MariaDB)
DATABASE_URL="mysql://root:password@localhost:3306/psu_mental_health"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-super-secret-key-min-32-chars-change-this"

# PSU OAuth2 / OpenID Connect (ขอจากมหาวิทยาลัย)
PSU_CLIENT_ID="your-psu-oauth-client-id"
PSU_CLIENT_SECRET="your-psu-oauth-client-secret"
PSU_ISSUER="https://oauth.psu.ac.th"
PSU_AUTHORIZATION_URL="https://oauth.psu.ac.th/oauth2/authorize"
PSU_TOKEN_URL="https://oauth.psu.ac.th/oauth2/token"
PSU_USERINFO_URL="https://oauth.psu.ac.th/oauth2/userinfo"

# PSU APIs (ขอจากมหาวิทยาลัย)
PSU_API_BASE_URL="https://api.psu.ac.th"
PSU_API_TOKEN="your-psu-api-token"
PSU_DASS_API_URL="https://api.psu.ac.th/dass21"

# App
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NEXT_PUBLIC_DASS_ASSESSMENT_URL="https://assess.psu.ac.th/dass21"
```

### 4. สร้างฐานข้อมูล MariaDB

```sql
CREATE DATABASE psu_mental_health CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 5. รัน Prisma Migration

```bash
npm run db:push
# หรือ
npm run db:migrate
```

### 6. Seed ข้อมูลเริ่มต้น (สร้างนักจิตวิทยา, จิตแพทย์ และข้อมูลทดสอบ)

```bash
npm run db:seed
```

ข้อมูลที่ถูก seed:
- นักจิตวิทยา 3 คน (psych001, psych002, psych003)
- จิตแพทย์ 1 คน (psych_dr001)
- นักศึกษาตัวอย่าง 3 คน (std001, std002, std003)
- ผลประเมิน DASS-21 ตัวอย่าง

> ⚠️ รหัสผ่าน seed ใช้สำหรับทดสอบเท่านั้น — ในระบบจริงใช้ PSU Passport

### 7. รันระบบ

```bash
npm run dev
```

เปิด [http://localhost:3000](http://localhost:3000)

---

## 👥 บทบาทผู้ใช้งาน (Roles)

| Role | Username | เส้นทาง |
|---|---|---|
| นักศึกษา (STUDENT) | รหัสนักศึกษา (ตัวเลข) | `/dashboard/student` |
| นักจิตวิทยา (PSYCHOLOGIST) | ชื่อ.นามสกุล หรืออีเมล | `/dashboard/psychologist` |
| จิตแพทย์ (PSYCHIATRIST) | ชื่อ.นามสกุล หรืออีเมล | `/dashboard/psychiatrist` |

---

## 🗂️ โครงสร้างโปรเจค

```
src/
├── app/
│   ├── api/
│   │   ├── auth/[...nextauth]/   # PSU OAuth2 + NextAuth
│   │   ├── appointments/         # จัดการนัดหมาย
│   │   ├── case-files/           # เคสไฟล์
│   │   ├── consultations/        # บันทึกการให้คำปรึกษา
│   │   ├── dashboard/            # ข้อมูล Analytics
│   │   ├── notifications/        # การแจ้งเตือน
│   │   ├── articles/             # บทความ Self Care
│   │   ├── referrals/            # ส่งต่อจิตแพทย์
│   │   ├── schedules/            # ตารางเวลา
│   │   └── students/             # ข้อมูลนักศึกษา
│   │
│   ├── dashboard/
│   │   ├── student/              # หน้าสำหรับนักศึกษา
│   │   ├── psychologist/         # หน้าสำหรับนักจิตวิทยา
│   │   └── psychiatrist/         # หน้าสำหรับจิตแพทย์
│   │
│   ├── login/                    # หน้าเข้าสู่ระบบ PSU Passport
│   └── layout.tsx
│
├── components/
│   ├── layout/DashboardLayout.tsx
│   └── dashboard/
│       ├── StudentDashboard.tsx
│       └── PsychologistDashboard.tsx
│
├── lib/
│   ├── auth.ts          # Auth helpers + Audit Log + Notification
│   ├── prisma.ts        # Prisma client singleton
│   └── psu-api.ts       # PSU API service (student data, DASS results)
│
├── types/index.ts        # TypeScript types + DASS level utils
└── middleware.ts         # Route protection by role
```

---

## 🔒 ระบบ Authentication (PSU Passport + OAuth2)

ระบบใช้ **PSU Passport** (OAuth2 / OpenID Connect) ของมหาวิทยาลัย:

1. **นักศึกษา** → username = รหัสนักศึกษา (ตัวเลข 10+ หลัก)
2. **บุคลากร** → username = ชื่อ.นามสกุล หรืออีเมลมหาวิทยาลัย

### Flow การ Login:
```
User กรอก username/password
→ ส่งไปยัง PSU OAuth2 Authorization Server
→ ได้รับ Access Token + User Info
→ ระบบตรวจสอบ psuId ในฐานข้อมูล
→ ถ้าเป็นนักศึกษาใหม่ → สร้าง User + Student record อัตโนมัติ
→ ถ้าเป็นบุคลากร → ต้องมีการเพิ่มสิทธิ์โดย admin ก่อน
→ Redirect ตาม role (/dashboard/student | /psychologist | /psychiatrist)
```

### การเพิ่มบุคลากร (นักจิตวิทยา/จิตแพทย์):
ใช้ Prisma Studio หรือ seed script เพิ่ม User ที่มี role = PSYCHOLOGIST/PSYCHIATRIST

```bash
npm run db:studio
```

---

## 📊 เกณฑ์คะแนน DASS-21

| ระดับ | สี | ซึมเศร้า | วิตกกังวล | เครียด |
|---|---|---|---|---|
| ปกติ | ⬜ ขาว | 0-4 | 0-3 | 0-7 |
| เล็กน้อย | 🟩 เขียว | 5-6 | 4-5 | 8-9 |
| ปานกลาง | 🟨 เหลือง | 7-10 | 6-7 | 10-12 |
| รุนแรง | 🟧 ส้ม | 11-13 | 8-9 | 13-16 |
| รุนแรงมาก | 🟥 แดง | ≥14 | ≥10 | ≥17 |

> เคสเร่งด่วน = ถ้ามีด้านใดด้านหนึ่งอยู่ในระดับ "รุนแรง" หรือ "รุนแรงมาก"

---

## 🔗 PSU API Integration

### API ที่ต้องขอจากมหาวิทยาลัย:

| API | ใช้สำหรับ |
|---|---|
| `GET /v1/students/{studentCode}` | ข้อมูลนักศึกษา (ชื่อ, คณะ, ผู้ปกครอง ฯลฯ) |
| `GET /v1/dass21/results/{studentCode}` | ผลการประเมิน DASS-21 |
| OAuth2 Endpoints | Authentication |

> ใน development mode ระบบจะใช้ mock data อัตโนมัติ

---

## 🛠️ คำสั่งที่มีประโยชน์

```bash
npm run dev          # รัน development server
npm run build        # Build production
npm run db:generate  # Generate Prisma client
npm run db:push      # Push schema ไปยัง DB (no migration)
npm run db:migrate   # สร้าง migration
npm run db:seed      # Seed ข้อมูลเริ่มต้น
npm run db:studio    # เปิด Prisma Studio (GUI)
```

---

## 📋 หน้าที่มีในระบบ

### นักศึกษา
- `/dashboard/student` — หน้าหลัก แสดงผล DASS-21 และสถานะการนัดหมาย
- `/dashboard/student/assessment` — ประวัติผลการประเมิน DASS-21
- `/dashboard/student/appointments` — การนัดหมายทั้งหมด
- `/dashboard/student/appointments/new` — สร้างคำขอนัดหมายใหม่
- `/dashboard/student/articles` — บทความ Self Care
- `/dashboard/student/notifications` — การแจ้งเตือน

### นักจิตวิทยา
- `/dashboard/psychologist` — หน้าหลัก ภาพรวมระบบ
- `/dashboard/psychologist/alerts` — เคสเร่งด่วน (ระดับรุนแรง+)
- `/dashboard/psychologist/appointments` — จัดการนัดหมายทั้งหมด
- `/dashboard/psychologist/consultations` — รายการบันทึกการให้คำปรึกษา
- `/dashboard/psychologist/consultations/new` — บันทึกการให้คำปรึกษาใหม่
- `/dashboard/psychologist/students` — ค้นหาและดูข้อมูลนักศึกษา
- `/dashboard/psychologist/dashboard` — Analytics Dashboard
- `/dashboard/psychologist/schedule` — ตารางเวลาทำงาน
- `/dashboard/psychologist/articles` — จัดการบทความ Self Care
- `/dashboard/psychologist/notifications` — การแจ้งเตือน

### จิตแพทย์
- `/dashboard/psychiatrist` — หน้าหลัก
- `/dashboard/psychiatrist/referrals` — การนัดหมายส่งต่อ
- `/dashboard/psychiatrist/schedule` — ตารางเวลาทำงาน
- `/dashboard/psychiatrist/notifications` — การแจ้งเตือน

---

## 📝 License

Internal use — Prince of Songkla University
