import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAuth } from '@/lib/auth'
import { Role } from '@prisma/client'
import { z } from 'zod'

const scheduleSchema = z.object({
  dayOfWeek: z.number().min(0).max(6).optional(),
  specificDate: z.string().optional(),
  startTime: z.string(),
  endTime: z.string(),
  isOpen: z.boolean(),
})

export const GET = withAuth(async (req, session) => {
  const psychologistId = session.user.psychologistId

  const schedules = await prisma.psychologistSchedule.findMany({
    where: { psychologistId },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json(schedules)
})

export const POST = withAuth(async (req, session) => {
  if (session.user.role !== Role.PSYCHOLOGIST) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const body = await req.json()
  const data = scheduleSchema.parse(body)

  const schedule = await prisma.psychologistSchedule.create({
    data: {
      psychologistId: session.user.psychologistId!,
      dayOfWeek: data.dayOfWeek,
      specificDate: data.specificDate ? new Date(data.specificDate) : undefined,
      startTime: data.startTime,
      endTime: data.endTime,
      isOpen: data.isOpen,
    },
  })

  return NextResponse.json(schedule, { status: 201 })
}, [Role.PSYCHOLOGIST])
