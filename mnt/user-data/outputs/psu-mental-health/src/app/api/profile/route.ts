import { NextResponse } from 'next/server'
import { withAuth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export const GET = withAuth(async (req, session) => {
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      student: true,
      psychologist: true,
      psychiatrist: true,
    },
  })

  return NextResponse.json({
    id: user?.id,
    psuId: user?.psuId,
    role: user?.role,
    displayName: user?.displayName,
    studentCode: user?.student?.studentCode,
    studentId: user?.student?.id,
    psychologistId: user?.psychologist?.id,
    psychiatristId: user?.psychiatrist?.id,
  })
})
