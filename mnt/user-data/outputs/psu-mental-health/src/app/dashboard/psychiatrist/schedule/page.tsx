import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { prisma } from '@/lib/prisma'
import PsychiatristScheduleClient from './ScheduleClient'

export default async function PsychiatristSchedulePage() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.psychiatristId) return null

  const schedules = await prisma.psychiatristSchedule.findMany({
    where: { psychiatristId: session.user.psychiatristId },
    orderBy: { createdAt: 'desc' },
  })

  return (
    <PsychiatristScheduleClient
      schedules={JSON.parse(JSON.stringify(schedules))}
      psychiatristId={session.user.psychiatristId}
    />
  )
}
