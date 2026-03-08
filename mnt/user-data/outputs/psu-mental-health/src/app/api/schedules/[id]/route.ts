import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { prisma } from '@/lib/prisma'

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()

  try {
    // Try psychologist schedule first
    if (session.user.psychologistId) {
      const psched = await prisma.psychologistSchedule.findFirst({
        where: { id: params.id, psychologistId: session.user.psychologistId },
      })
      if (psched) {
        const updated = await prisma.psychologistSchedule.update({
          where: { id: params.id },
          data: { isOpen: body.isOpen },
        })
        return NextResponse.json({ schedule: updated })
      }
    }

    // Try psychiatrist schedule
    if (session.user.psychiatristId) {
      const updated = await prisma.psychiatristSchedule.update({
        where: { id: params.id },
        data: { isOpen: body.isOpen },
      })
      return NextResponse.json({ schedule: updated })
    }

    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
