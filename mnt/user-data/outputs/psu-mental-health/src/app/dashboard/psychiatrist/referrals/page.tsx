import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { prisma } from '@/lib/prisma'
import PsychiatristReferralsClient from './ReferralsClient'

export default async function PsychiatristReferralsPage() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.psychiatristId) return null

  const referrals = await prisma.referral.findMany({
    where: { psychiatristId: session.user.psychiatristId },
    include: {
      caseFile: {
        include: {
          student: { include: { dassResults: { orderBy: { assessmentDate: 'desc' }, take: 1 } } },
        },
      },
      psychologist: true,
    },
    orderBy: { createdAt: 'desc' },
  })

  return <PsychiatristReferralsClient referrals={JSON.parse(JSON.stringify(referrals))} />
}
