import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { prisma } from '@/lib/prisma'
import StudentDashboard from '@/components/dashboard/StudentDashboard'

export default async function StudentHomePage() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.studentId) return null

  const student = await prisma.student.findUnique({
    where: { id: session.user.studentId },
  })

  const latestDass = await prisma.dassResult.findFirst({
    where: { studentId: session.user.studentId },
    orderBy: { assessmentDate: 'desc' },
  })

  const unreadNotifications = await prisma.notification.count({
    where: { userId: session.user.id, isRead: false },
  })

  const pendingAppointments = await prisma.appointment.count({
    where: {
      studentId: session.user.studentId,
      status: { in: ['PENDING', 'SCHEDULED', 'CONFIRMED'] },
    },
  })

  return (
    <StudentDashboard
      student={student}
      latestDass={latestDass}
      unreadNotifications={unreadNotifications}
      pendingAppointments={pendingAppointments}
      dassAssessmentUrl={process.env.NEXT_PUBLIC_DASS_ASSESSMENT_URL || '#'}
    />
  )
}
