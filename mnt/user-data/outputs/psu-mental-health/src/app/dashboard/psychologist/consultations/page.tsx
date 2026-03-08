import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { prisma } from '@/lib/prisma'
import ConsultationsListClient from './ConsultationsListClient'

export default async function ConsultationsPage() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.psychologistId) return null

  const consultations = await prisma.consultationRecord.findMany({
    where: { psychologistId: session.user.psychologistId },
    include: {
      student: true,
      caseFile: true,
    },
    orderBy: { consultDate: 'desc' },
    take: 50,
  })

  return <ConsultationsListClient consultations={JSON.parse(JSON.stringify(consultations))} />
}
