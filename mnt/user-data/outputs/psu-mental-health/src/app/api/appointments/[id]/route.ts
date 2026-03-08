import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAuth, logAudit, sendNotification } from '@/lib/auth'
import { Role } from '@prisma/client'
import { z } from 'zod'

const updateSchema = z.object({
  action: z.string().optional(), // SCHEDULE, CONFIRM, CANCEL, RESCHEDULE
  psychologistId: z.string().optional(),
  appointmentDate: z.string().optional(),
  startTime: z.string().optional(),
  endTime: z.string().optional(),
  status: z.enum(['PENDING', 'SCHEDULED', 'CONFIRMED', 'COMPLETED', 'CANCELLED', 'RESCHEDULED']).optional(),
  problemCategory: z.string().optional(),
  problemDetail: z.string().optional(),
  cancelReason: z.string().optional(),
})

export const PATCH = withAuth(async (req, session) => {
  const id = req.url.split('/').pop()!
  const body = await req.json()
  const data = updateSchema.parse(body)

  const existing = await prisma.appointment.findUnique({
    where: { id },
    include: {
      student: { include: { user: true } },
      psychologist: { include: { user: true } },
    },
  })

  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  // Permission check
  if (session.user.role === Role.STUDENT && existing.studentId !== session.user.studentId) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  // Map action to status
  let resolvedStatus = data.status
  if (data.action === 'SCHEDULE') resolvedStatus = 'SCHEDULED'
  else if (data.action === 'CONFIRM') resolvedStatus = 'CONFIRMED'
  else if (data.action === 'CANCEL') resolvedStatus = 'CANCELLED'

  const { action: _action, ...updateData } = data as Record<string, unknown>
  const updated = await prisma.appointment.update({
    where: { id },
    data: { ...updateData, status: resolvedStatus || existing.status, lastModifiedBy: session.user.id },
    include: { student: { include: { user: true } }, psychologist: { include: { user: true } } },
  })

  // Audit log
  await logAudit({
    userId: session.user.id,
    action: 'UPDATE',
    entityType: 'Appointment',
    entityId: id,
    oldData: existing,
    newData: updated,
    description: `แก้ไขการนัดหมาย โดย ${session.user.displayName} (${session.user.role}) - สถานะ: ${resolvedStatus || data.status || existing.status}`,
    request: req,
  })

  // Notify relevant parties
  const notifyTargets: string[] = []

  if (session.user.role === Role.STUDENT && existing.psychologist?.user) {
    notifyTargets.push(existing.psychologist.user.id)
  }
  if (session.user.role === Role.PSYCHOLOGIST && existing.student?.user) {
    notifyTargets.push(existing.student.user.id)
  }

  for (const userId of notifyTargets) {
    const isCancelled = resolvedStatus === 'CANCELLED' || data.status === 'CANCELLED'
    await sendNotification({
      userId,
      title: isCancelled ? 'การนัดหมายถูกยกเลิก' : 'การนัดหมายมีการเปลี่ยนแปลง',
      message: `${session.user.displayName} ได้${isCancelled ? 'ยกเลิก' : 'แก้ไข'}การนัดหมาย${data.cancelReason ? ` เหตุผล: ${data.cancelReason}` : ''}`,
      type: 'APPOINTMENT',
      relatedId: id,
      relatedType: 'Appointment',
    })
  }

  return NextResponse.json(updated)
})

export const GET = withAuth(async (req, session) => {
  const id = req.url.split('/').pop()!

  const appointment = await prisma.appointment.findUnique({
    where: { id },
    include: {
      student: true,
      psychologist: { select: { fullName: true } },
    },
  })

  if (!appointment) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  // Permission: students can only see their own
  if (session.user.role === Role.STUDENT && appointment.studentId !== session.user.studentId) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  return NextResponse.json(appointment)
})
