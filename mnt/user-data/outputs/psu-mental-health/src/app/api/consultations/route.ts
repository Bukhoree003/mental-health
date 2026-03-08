import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAuth, logAudit } from '@/lib/auth'
import { Role } from '@prisma/client'
import { z } from 'zod'

const createConsultationSchema = z.object({
  caseFileId: z.string(),
  studentId: z.string(),
  consultDate: z.string(),
  startTime: z.string(),
  endTime: z.string(),
  serviceType: z.string().optional(),
  chiefComplaint: z.string().optional(),
  generalAppearance: z.string().optional(),
  behaviorDuringSession: z.string().optional(),
  sessionSummary: z.string().optional(),
  treatmentPlan: z.string().optional(),
  depressionScore: z.number().optional(),
  anxietyScore: z.number().optional(),
  stressScore: z.number().optional(),
  signatureData: z.string().optional(),
})

export const POST = withAuth(async (req, session) => {
  if (session.user.role !== Role.PSYCHOLOGIST) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const body = await req.json()
  const data = createConsultationSchema.parse(body)

  // Get session number
  const sessionCount = await prisma.consultationRecord.count({
    where: { caseFileId: data.caseFileId },
  })

  const record = await prisma.consultationRecord.create({
    data: {
      ...data,
      consultDate: new Date(data.consultDate),
      psychologistId: session.user.psychologistId!,
      sessionNumber: sessionCount + 1,
      createdBy: session.user.id,
      signedAt: data.signatureData ? new Date() : undefined,
    },
  })

  await logAudit({
    userId: session.user.id,
    action: 'CREATE',
    entityType: 'ConsultationRecord',
    entityId: record.id,
    newData: record,
    description: `บันทึกการให้คำปรึกษาครั้งที่ ${record.sessionNumber}`,
    request: req,
  })

  return NextResponse.json(record, { status: 201 })
}, [Role.PSYCHOLOGIST])

export const GET = withAuth(async (req, session) => {
  const { searchParams } = new URL(req.url)
  const studentId = searchParams.get('studentId')
  const caseFileId = searchParams.get('caseFileId')

  if (session.user.role === Role.STUDENT) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const records = await prisma.consultationRecord.findMany({
    where: {
      ...(studentId && { studentId }),
      ...(caseFileId && { caseFileId }),
    },
    include: {
      psychologist: { select: { fullName: true } },
      student: { select: { fullNameTh: true, studentCode: true } },
    },
    orderBy: { consultDate: 'desc' },
  })

  return NextResponse.json(records)
})
