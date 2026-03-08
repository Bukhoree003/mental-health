import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAuth, logAudit } from '@/lib/auth'
import { Role } from '@prisma/client'
import { z } from 'zod'
import { v4 as uuidv4 } from 'uuid'

export const GET = withAuth(async (req, session) => {
  if (session.user.role === Role.STUDENT) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { searchParams } = new URL(req.url)
  const studentId = searchParams.get('studentId')

  if (studentId) {
    const caseFile = await prisma.caseFile.findFirst({
      where: { studentId, status: { in: ['ACTIVE', 'FOLLOW_UP'] } },
      orderBy: { openedAt: 'desc' },
    })
    return NextResponse.json(caseFile || {})
  }

  const caseFiles = await prisma.caseFile.findMany({
    include: {
      student: { select: { studentCode: true, fullNameTh: true, faculty: true } },
      psychologist: { select: { fullName: true } },
    },
    orderBy: { openedAt: 'desc' },
  })

  return NextResponse.json(caseFiles)
})

export const POST = withAuth(async (req, session) => {
  if (session.user.role !== Role.PSYCHOLOGIST) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const body = await req.json()
  const { studentId } = body

  // Check existing active case
  const existing = await prisma.caseFile.findFirst({
    where: { studentId, status: { in: ['ACTIVE', 'FOLLOW_UP'] } },
  })

  if (existing) return NextResponse.json(existing)

  // Generate case number
  const year = new Date().getFullYear() + 543
  const count = await prisma.caseFile.count()
  const caseNumber = `PSU-${year}-${String(count + 1).padStart(6, '0')}`

  const caseFile = await prisma.caseFile.create({
    data: {
      studentId,
      psychologistId: session.user.psychologistId,
      caseNumber,
    },
  })

  await logAudit({
    userId: session.user.id,
    action: 'CREATE',
    entityType: 'CaseFile',
    entityId: caseFile.id,
    description: `เปิดเคส ${caseNumber}`,
    request: req,
  })

  return NextResponse.json(caseFile, { status: 201 })
}, [Role.PSYCHOLOGIST])

export const PATCH = withAuth(async (req, session) => {
  if (session.user.role !== Role.PSYCHOLOGIST) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { searchParams } = new URL(req.url)
  const id = searchParams.get('id')!
  const body = await req.json()
  const { status, notes } = body

  const existing = await prisma.caseFile.findUnique({ where: { id } })
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const updated = await prisma.caseFile.update({
    where: { id },
    data: {
      status,
      notes,
      closedAt: status === 'CLOSED' ? new Date() : undefined,
      closedBy: status === 'CLOSED' ? session.user.id : undefined,
    },
  })

  await logAudit({
    userId: session.user.id,
    action: 'UPDATE',
    entityType: 'CaseFile',
    entityId: id,
    oldData: existing,
    newData: updated,
    description: `เปลี่ยนสถานะเคส ${existing.caseNumber} เป็น ${status} โดย ${session.user.displayName}`,
    request: req,
  })

  return NextResponse.json(updated)
})
