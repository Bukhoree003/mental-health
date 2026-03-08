import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAuth, logAudit } from '@/lib/auth'
import { Role, SeverityLevel } from '@prisma/client'
import { z } from 'zod'

const updateSchema = z.object({
  title: z.string().min(1).optional(),
  content: z.string().min(1).optional(),
  targetLevel: z.nativeEnum(SeverityLevel).optional(),
  targetDimension: z.string().optional(),
  imageUrl: z.string().optional(),
  isPublished: z.boolean().optional(),
})

export const PATCH = withAuth(async (req, session) => {
  if (session.user.role !== Role.PSYCHOLOGIST) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const id = req.url.split('/').pop()!
  const body = await req.json()
  const data = updateSchema.parse(body)

  const existing = await prisma.selfCareArticle.findUnique({ where: { id } })
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const updated = await prisma.selfCareArticle.update({
    where: { id },
    data: { ...data, updatedBy: session.user.id },
  })

  await logAudit({
    userId: session.user.id,
    action: 'UPDATE',
    entityType: 'SelfCareArticle',
    entityId: id,
    oldData: existing,
    newData: updated,
    description: `แก้ไขบทความ: ${updated.title}`,
    request: req,
  })

  return NextResponse.json(updated)
})

export const DELETE = withAuth(async (req, session) => {
  if (session.user.role !== Role.PSYCHOLOGIST) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const id = req.url.split('/').pop()!
  const existing = await prisma.selfCareArticle.findUnique({ where: { id } })
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  await prisma.selfCareArticle.delete({ where: { id } })

  await logAudit({
    userId: session.user.id,
    action: 'DELETE',
    entityType: 'SelfCareArticle',
    entityId: id,
    oldData: existing,
    description: `ลบบทความ: ${existing.title}`,
    request: req,
  })

  return NextResponse.json({ success: true })
})
