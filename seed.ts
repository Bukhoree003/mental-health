import { PrismaClient, Role, SeverityLevel } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // สร้าง Psychologists 3 คน
  const psych1User = await prisma.user.upsert({
    where: { psuId: 'psych001' },
    update: {},
    create: {
      psuId: 'psych001',
      email: 'somchai.k@psu.ac.th',
      role: Role.PSYCHOLOGIST,
      displayName: 'สมชาย กิจเจริญ',
      isActive: true,
    },
  })
  await prisma.psychologist.upsert({
    where: { userId: psych1User.id },
    update: {},
    create: {
      userId: psych1User.id,
      fullName: 'สมชาย กิจเจริญ',
      email: 'somchai.k@psu.ac.th',
    },
  })

  const psych2User = await prisma.user.upsert({
    where: { psuId: 'psych002' },
    update: {},
    create: {
      psuId: 'psych002',
      email: 'wanida.s@psu.ac.th',
      role: Role.PSYCHOLOGIST,
      displayName: 'วนิดา สุขสันต์',
      isActive: true,
    },
  })
  await prisma.psychologist.upsert({
    where: { userId: psych2User.id },
    update: {},
    create: {
      userId: psych2User.id,
      fullName: 'วนิดา สุขสันต์',
      email: 'wanida.s@psu.ac.th',
    },
  })

  const psych3User = await prisma.user.upsert({
    where: { psuId: 'psych003' },
    update: {},
    create: {
      psuId: 'psych003',
      email: 'nattaporn.c@psu.ac.th',
      role: Role.PSYCHOLOGIST,
      displayName: 'ณัฐพร ชัยวัฒน์',
      isActive: true,
    },
  })
  await prisma.psychologist.upsert({
    where: { userId: psych3User.id },
    update: {},
    create: {
      userId: psych3User.id,
      fullName: 'ณัฐพร ชัยวัฒน์',
      email: 'nattaporn.c@psu.ac.th',
    },
  })

  // สร้าง Psychiatrist 1 คน
  const psychiatristUser = await prisma.user.upsert({
    where: { psuId: 'doctor001' },
    update: {},
    create: {
      psuId: 'doctor001',
      email: 'prasit.w@psu.ac.th',
      role: Role.PSYCHIATRIST,
      displayName: 'นพ.ประสิทธิ์ วิชัย',
      isActive: true,
    },
  })
  await prisma.psychiatrist.upsert({
    where: { userId: psychiatristUser.id },
    update: {},
    create: {
      userId: psychiatristUser.id,
      fullName: 'นพ.ประสิทธิ์ วิชัย',
      email: 'prasit.w@psu.ac.th',
    },
  })

  // สร้างบทความ Self Care ตัวอย่าง
  const articles = [
    {
      title: 'เทคนิคผ่อนคลายความเครียดด้วยการหายใจ',
      content: `## การหายใจแบบกล่อง (Box Breathing)

การหายใจแบบกล่องเป็นเทคนิคที่ช่วยลดความเครียดได้อย่างรวดเร็ว

**วิธีปฏิบัติ:**
1. หายใจเข้าช้าๆ นับ 1-4
2. กลั้นหายใจ นับ 1-4
3. หายใจออกช้าๆ นับ 1-4
4. กลั้นหายใจ นับ 1-4
5. ทำซ้ำ 4-5 รอบ

ปฏิบัติวันละ 10-15 นาที จะช่วยให้จิตใจสงบขึ้นได้`,
      targetLevel: SeverityLevel.MILD,
      targetDimension: 'STRESS',
      authorId: psych1User.id,
      createdBy: psych1User.id,
    },
    {
      title: 'การดูแลสุขภาพจิตในชีวิตประจำวัน',
      content: `## 5 วิธีดูแลสุขภาพจิตง่ายๆ ที่ทำได้ทุกวัน

1. **นอนหลับให้เพียงพอ** - 7-9 ชั่วโมงต่อคืน
2. **ออกกำลังกายสม่ำเสมอ** - แม้แค่ 30 นาที/วัน
3. **ทานอาหารที่มีประโยชน์** - ลดน้ำตาลและคาเฟอีน
4. **พูดคุยกับคนที่ไว้ใจ** - ไม่สะสมความทุกข์คนเดียว
5. **หาเวลาทำสิ่งที่ชอบ** - งานอดิเรกที่ผ่อนคลาย`,
      targetLevel: SeverityLevel.NORMAL,
      targetDimension: 'ALL',
      authorId: psych2User.id,
      createdBy: psych2User.id,
    },
    {
      title: 'รับมือกับความวิตกกังวลในช่วงสอบ',
      content: `## เตรียมใจก่อนสอบ

ความวิตกกังวลก่อนสอบเป็นเรื่องปกติ แต่ถ้ามากเกินไปจะส่งผลเสีย

**เทคนิคลดความวิตกกังวล:**
- **Progressive Muscle Relaxation:** เกร็งและคลายกล้ามเนื้อทีละส่วน
- **Positive Self-Talk:** พูดกับตัวเองในแง่บวก "ฉันเตรียมมาดีแล้ว"
- **Grounding 5-4-3-2-1:** สังเกต 5 สิ่งที่เห็น, 4 สิ่งที่สัมผัส, 3 เสียง, 2 กลิ่น, 1 รส

**หากยังวิตกกังวลมาก** ให้ติดต่อนักจิตวิทยาของมหาวิทยาลัยเพื่อขอรับคำปรึกษา`,
      targetLevel: SeverityLevel.MODERATE,
      targetDimension: 'ANXIETY',
      authorId: psych3User.id,
      createdBy: psych3User.id,
    },
  ]

  for (const article of articles) {
    await prisma.selfCareArticle.create({ data: article })
  }

  console.log('✅ Seed completed!')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
