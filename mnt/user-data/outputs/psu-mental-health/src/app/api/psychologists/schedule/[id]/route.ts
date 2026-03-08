import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAuth } from '@/lib/auth'
import { Role } from '@prisma/client'

export const PATCH = withAuth(async (req, session) => {
  if (session.user.role !== Role.PSYCHOLOGIST) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const id = req.url.split('/').pop()!
  const body = await req.json()

  const schedule = await prisma.psychologistSchedule.findUnique({ where: { id } })
  if (!schedule || schedule.psychologistId !== session.user.psychologistId) {
    return NextResponse.json({ error: 'Not found or forbidden' }, { status: 404 })
  }

  const updated = await prisma.psychologistSchedule.update({
    where: { id },
    data: body,
  })

  return NextResponse.json(updated)
}, [Role.PSYCHOLOGIST])

export const DELETE = withAuth(async (req, session) => {
  if (session.user.role !== Role.PSYCHOLOGIST) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const id = req.url.split('/').pop()!
  await prisma.psychologistSchedule.delete({ where: { id } })
  return NextResponse.json({ success: true })
}, [Role.PSYCHOLOGIST])
