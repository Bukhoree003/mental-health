import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAuth, logAudit, sendNotification } from '@/lib/auth'
import { Role } from '@prisma/client'
import { z } from 'zod'

const createAppointmentSchema = z.object({
  studentId: z.string(),
  psychologistId: z.string().optional(),
  appointmentDate: z.string().optional(),
  startTime: z.string().optional(),
  endTime: z.string().optional(),
  problemCategory: z.string().optional(),
  problemDetail: z.string().optional(),
  isUrgent: z.boolean().optional(),
  createdByPsychologist: z.boolean().optional(),
})

export const GET = withAuth(async (req, session) => {
  const { searchParams } = new URL(req.url)
  const status = searchParams.get('status')
  const studentId = searchParams.get('studentId')

  let where: Record<string, unknown> = {}

  if (session.user.role === Role.STUDENT) {
    where.studentId = session.user.studentId
  } else if (session.user.role === Role.PSYCHOLOGIST) {
    if (studentId) where.studentId = studentId
  }

  if (status) where.status = status

  const appointments = await prisma.appointment.findMany({
    where,
    include: {
      student: { select: { studentCode: true, fullNameTh: true, faculty: true } },
      psychologist: { select: { fullName: true } },
    },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json(appointments)
})

export const POST = withAuth(async (req, session) => {
  const body = await req.json()
  const data = createAppointmentSchema.parse(body)

  let studentId = data.studentId

  // ถ้าเป็นนักศึกษา ใช้ studentId ของตัวเอง
  if (session.user.role === Role.STUDENT) {
    studentId = session.user.studentId!

    // ตรวจสอบว่าทำแบบประเมินแล้วหรือยัง
    const dassResult = await prisma.dassResult.findFirst({
      where: { studentId },
      orderBy: { assessmentDate: 'desc' },
    })

    if (!dassResult) {
      return NextResponse.json(
        { error: 'ต้องทำแบบประเมิน DASS-21 ก่อนจึงจะสามารถนัดหมายได้' },
        { status: 400 }
      )
    }
  }

  const appointment = await prisma.appointment.create({
    data: {
      studentId,
      psychologistId: data.psychologistId,
      appointmentDate: data.appointmentDate ? new Date(data.appointmentDate) : undefined,
      startTime: data.startTime,
      endTime: data.endTime,
      problemCategory: data.problemCategory,
      problemDetail: data.problemDetail,
      isUrgent: data.isUrgent || false,
      status: data.createdByPsychologist ? 'SCHEDULED' : 'PENDING',
      createdBy: session.user.id,
    },
    include: { student: true },
  })

  // Audit log
  await logAudit({
    userId: session.user.id,
    action: 'CREATE',
    entityType: 'Appointment',
    entityId: appointment.id,
    newData: appointment,
    description: `สร้างการนัดหมายสำหรับ ${appointment.student.fullNameTh || appointment.student.studentCode}`,
    request: req,
  })

  // Send notification
  if (data.createdByPsychologist && appointment.studentId) {
    const student = await prisma.student.findUnique({
      where: { id: appointment.studentId },
      include: { user: true },
    })
    if (student?.user) {
      await sendNotification({
        userId: student.user.id,
        title: 'มีการนัดหมายใหม่',
        message: `นักจิตวิทยาได้กำหนดวันนัดหมายให้คุณในวันที่ ${data.appointmentDate} เวลา ${data.startTime} น.`,
        type: 'APPOINTMENT',
        relatedId: appointment.id,
        relatedType: 'Appointment',
      })
    }
  } else if (session.user.role === Role.STUDENT) {
    // แจ้งนักจิตวิทยาทุกคน
    const psychologists = await prisma.psychologist.findMany({ include: { user: true } })
    for (const psych of psychologists) {
      await sendNotification({
        userId: psych.user.id,
        title: 'มีคำขอนัดหมายใหม่',
        message: `นักศึกษา ${appointment.student.fullNameTh || appointment.student.studentCode} ขอนัดหมายรับคำปรึกษา`,
        type: 'APPOINTMENT',
        relatedId: appointment.id,
        relatedType: 'Appointment',
      })
    }
  }

  return NextResponse.json(appointment, { status: 201 })
})
