import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import ConsultationDetailClient from './ConsultationDetailClient'

export default async function ConsultationDetailPage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.psychologistId) return null

  const consultation = await prisma.consultationRecord.findUnique({
    where: { id: params.id },
    include: {
      student: true,
      psychologist: true,
      caseFile: true,
    },
  })

  if (!consultation) notFound()

  return <ConsultationDetailClient consultation={JSON.parse(JSON.stringify(consultation))} />
}
