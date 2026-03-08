import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { prisma } from '@/lib/prisma'
import PsychologistAppointmentsClient from './AppointmentsClient'

export default async function PsychologistAppointmentsPage() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.psychologistId) return null

  const appointments = await prisma.appointment.findMany({
    where: {
      status: { in: ['PENDING', 'SCHEDULED', 'CONFIRMED'] },
    },
    include: {
      student: {
        include: { user: true, dassResults: { orderBy: { assessmentDate: 'desc' }, take: 1 } },
      },
      psychologist: true,
    },
    orderBy: { createdAt: 'desc' },
  })

  const psychologists = await prisma.psychologist.findMany({
    include: { user: true, schedules: true },
  })

  return (
    <PsychologistAppointmentsClient
      appointments={JSON.parse(JSON.stringify(appointments))}
      psychologists={JSON.parse(JSON.stringify(psychologists))}
      currentPsychologistId={session.user.psychologistId}
    />
  )
}
