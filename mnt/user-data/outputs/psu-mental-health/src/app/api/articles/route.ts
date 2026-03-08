import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAuth, logAudit } from '@/lib/auth'
import { Role, SeverityLevel } from '@prisma/client'
import { z } from 'zod'

const articleSchema = z.object({
  title: z.string().min(1),
  content: z.string().min(1),
  targetLevel: z.nativeEnum(SeverityLevel),
  targetDimension: z.string(),
  imageUrl: z.string().optional(),
  isPublished: z.boolean().optional(),
})

export const GET = withAuth(async (req, session) => {
  const { searchParams } = new URL(req.url)
  const level = searchParams.get('level') as SeverityLevel | null
  const dimension = searchParams.get('dimension')

  const articles = await prisma.selfCareArticle.findMany({
    where: {
      ...(level && { targetLevel: level }),
      ...(dimension && { targetDimension: dimension }),
      ...(session.user.role === Role.STUDENT && { isPublished: true }),
    },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json(articles)
})

export const POST = withAuth(async (req, session) => {
  if (session.user.role !== Role.PSYCHOLOGIST) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const body = await req.json()
  const data = articleSchema.parse(body)

  const article = await prisma.selfCareArticle.create({
    data: {
      ...data,
      authorId: session.user.id,
      createdBy: session.user.id,
    },
  })

  await logAudit({
    userId: session.user.id,
    action: 'CREATE',
    entityType: 'SelfCareArticle',
    entityId: article.id,
    description: `สร้างบทความ: ${article.title}`,
    request: req,
  })

  return NextResponse.json(article, { status: 201 })
}, [Role.PSYCHOLOGIST])
