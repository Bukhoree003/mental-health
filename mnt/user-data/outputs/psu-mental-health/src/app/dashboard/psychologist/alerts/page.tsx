import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { prisma } from '@/lib/prisma'
import { getDassLevel, getUrgencyScore, isUrgentCase, DASS_LEVELS } from '@/types'
import UrgentAlertsClient from './UrgentAlertsClient'

export default async function UrgentAlertsPage() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.psychologistId) return null

  // ดึงผลการประเมินล่าสุดของนักศึกษาทุกคน
  const latestResults = await prisma.dassResult.findMany({
    orderBy: { assessmentDate: 'desc' },
    distinct: ['studentId'],
    include: {
      student: {
        include: { user: true },
      },
    },
  })

  // กรองเฉพาะเคสเร่งด่วน
  const urgentCases = latestResults
    .filter((r) =>
      isUrgentCase({
        depressionScore: r.depressionScore,
        anxietyScore: r.anxietyScore,
        stressScore: r.stressScore,
      })
    )
    .map((r) => ({
      ...r,
      urgencyScore: getUrgencyScore({
        depressionScore: r.depressionScore,
        anxietyScore: r.anxietyScore,
        stressScore: r.stressScore,
      }),
      depressionLevel: getDassLevel('depression', r.depressionScore),
      anxietyLevel: getDassLevel('anxiety', r.anxietyScore),
      stressLevel: getDassLevel('stress', r.stressScore),
    }))
    .sort((a, b) => b.urgencyScore - a.urgencyScore)

  // ดึงรายชื่อนักจิตวิทยาทั้งหมด
  const psychologists = await prisma.psychologist.findMany({
    include: { user: true },
  })

  return (
    <UrgentAlertsClient
      urgentCases={JSON.parse(JSON.stringify(urgentCases))}
      psychologists={JSON.parse(JSON.stringify(psychologists))}
      currentPsychologistId={session.user.psychologistId}
    />
  )
}
