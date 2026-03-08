import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { prisma } from '@/lib/prisma'
import { getDassLevel, isUrgentCase } from '@/types'
import PsychologistDashboard from '@/components/dashboard/PsychologistDashboard'

export default async function PsychologistHomePage() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.psychologistId) return null

  // นับเคสเร่งด่วน
  const latestDassResults = await prisma.dassResult.findMany({
    orderBy: { assessmentDate: 'desc' },
    distinct: ['studentId'],
    include: { student: true },
  })

  const urgentCases = latestDassResults.filter((r) =>
    isUrgentCase({
      depressionScore: r.depressionScore,
      anxietyScore: r.anxietyScore,
      stressScore: r.stressScore,
    })
  )

  const todayAppointments = await prisma.appointment.count({
    where: {
      psychologistId: session.user.psychologistId,
      appointmentDate: {
        gte: new Date(new Date().setHours(0, 0, 0, 0)),
        lt: new Date(new Date().setHours(23, 59, 59, 999)),
      },
      status: { in: ['SCHEDULED', 'CONFIRMED'] },
    },
  })

  const pendingAppointments = await prisma.appointment.count({
    where: {
      status: 'PENDING',
    },
  })

  const unreadNotifications = await prisma.notification.count({
    where: { userId: session.user.id, isRead: false },
  })

  const recentConsultations = await prisma.consultationRecord.count({
    where: { psychologistId: session.user.psychologistId },
  })

  return (
    <PsychologistDashboard
      psychologistId={session.user.psychologistId}
      displayName={session.user.displayName}
      urgentCaseCount={urgentCases.length}
      todayAppointments={todayAppointments}
      pendingAppointments={pendingAppointments}
      unreadNotifications={unreadNotifications}
      totalConsultations={recentConsultations}
    />
  )
}
