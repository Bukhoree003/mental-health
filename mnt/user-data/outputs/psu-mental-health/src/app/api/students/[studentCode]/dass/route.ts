import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAuth } from '@/lib/auth'
import { Role } from '@prisma/client'
import { fetchDassResults } from '@/lib/psu-api'
import { getDassLevel } from '@/types'

// GET /api/students/[studentCode]/dass
export const GET = withAuth(async (req, session) => {
  const url = new URL(req.url)
  const studentCode = url.pathname.split('/')[4] // /api/students/[code]/dass

  // Students can only view their own
  if (session.user.role === Role.STUDENT) {
    const student = await prisma.student.findUnique({
      where: { id: session.user.studentId },
    })
    if (student?.studentCode !== studentCode) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }
  }

  // ดึงจาก DB ก่อน
  const student = await prisma.student.findUnique({ where: { studentCode } })
  if (!student) return NextResponse.json({ error: 'Student not found' }, { status: 404 })

  // Sync จาก PSU API
  const apiResults = await fetchDassResults(studentCode)

  for (const r of apiResults) {
    const existing = await prisma.dassResult.findFirst({
      where: {
        studentId: student.id,
        assessmentDate: new Date(r.assessmentDate),
      },
    })

    if (!existing) {
      await prisma.dassResult.create({
        data: {
          studentId: student.id,
          assessmentDate: new Date(r.assessmentDate),
          depressionScore: r.depressionScore,
          anxietyScore: r.anxietyScore,
          stressScore: r.stressScore,
          depressionLevel: getDassLevel('depression', r.depressionScore),
          anxietyLevel: getDassLevel('anxiety', r.anxietyScore),
          stressLevel: getDassLevel('stress', r.stressScore),
          rawData: r.rawData,
        },
      })
    }
  }

  const results = await prisma.dassResult.findMany({
    where: { studentId: student.id },
    orderBy: { assessmentDate: 'desc' },
  })

  return NextResponse.json(results)
})
