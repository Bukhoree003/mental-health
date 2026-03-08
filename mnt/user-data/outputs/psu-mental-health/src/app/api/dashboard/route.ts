import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAuth } from '@/lib/auth'
import { Role } from '@prisma/client'
import { getDassLevel, isUrgentCase } from '@/types'

export const GET = withAuth(async (req, session) => {
  if (session.user.role === Role.STUDENT) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { searchParams } = new URL(req.url)
  const faculty = searchParams.get('faculty')
  const year = searchParams.get('year')

  // Total students assessed
  const totalAssessed = await prisma.dassResult.groupBy({
    by: ['studentId'],
    _count: true,
  })

  // Latest results per student
  const latestResults = await prisma.dassResult.findMany({
    orderBy: { assessmentDate: 'desc' },
    distinct: ['studentId'],
    include: {
      student: true,
    },
    where: faculty
      ? { student: { faculty } }
      : year
      ? { student: { year: parseInt(year) } }
      : undefined,
  })

  // Level distribution
  const levelDistribution = {
    depression: { NORMAL: 0, MILD: 0, MODERATE: 0, SEVERE: 0, VERY_SEVERE: 0 },
    anxiety: { NORMAL: 0, MILD: 0, MODERATE: 0, SEVERE: 0, VERY_SEVERE: 0 },
    stress: { NORMAL: 0, MILD: 0, MODERATE: 0, SEVERE: 0, VERY_SEVERE: 0 },
  }

  let urgentCount = 0

  for (const r of latestResults) {
    const dl = getDassLevel('depression', r.depressionScore)
    const al = getDassLevel('anxiety', r.anxietyScore)
    const sl = getDassLevel('stress', r.stressScore)
    levelDistribution.depression[dl]++
    levelDistribution.anxiety[al]++
    levelDistribution.stress[sl]++

    if (isUrgentCase({ depressionScore: r.depressionScore, anxietyScore: r.anxietyScore, stressScore: r.stressScore })) {
      urgentCount++
    }
  }

  // Faculty distribution
  const facultyStats = await prisma.student.groupBy({
    by: ['faculty'],
    _count: { id: true },
    where: { faculty: { not: null } },
  })

  // Appointment stats
  const appointmentStats = await prisma.appointment.groupBy({
    by: ['status'],
    _count: { id: true },
  })

  // Monthly consultations (last 12 months)
  const twelveMonthsAgo = new Date()
  twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 12)

  const monthlyConsultations = await prisma.consultationRecord.findMany({
    where: { consultDate: { gte: twelveMonthsAgo } },
    select: { consultDate: true, psychologistId: true },
    orderBy: { consultDate: 'asc' },
  })

  // Per psychologist stats
  const psychologistStats = await prisma.psychologist.findMany({
    include: {
      consultationRecords: {
        select: { id: true, consultDate: true },
      },
      _count: { select: { consultationRecords: true } },
    },
  })

  return NextResponse.json({
    totalStudents: latestResults.length,
    urgentCount,
    levelDistribution,
    facultyStats,
    appointmentStats,
    monthlyConsultations,
    psychologistStats: psychologistStats.map((p) => ({
      id: p.id,
      fullName: p.fullName,
      totalConsultations: p._count.consultationRecords,
    })),
  })
}, [Role.PSYCHOLOGIST, Role.PSYCHIATRIST])
