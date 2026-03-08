import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const psychologistId = searchParams.get('psychologistId')
  const psychiatristId = searchParams.get('psychiatristId')

  if (psychologistId) {
    const schedules = await prisma.psychologistSchedule.findMany({
      where: { psychologistId, isOpen: true },
    })
    return NextResponse.json({ schedules })
  }

  if (psychiatristId) {
    const schedules = await prisma.psychiatristSchedule.findMany({
      where: { psychiatristId, isOpen: true },
    })
    return NextResponse.json({ schedules })
  }

  return NextResponse.json({ error: 'Missing query param' }, { status: 400 })
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const { type, dayOfWeek, specificDate, startTime, endTime, isOpen } = body

  try {
    if (type === 'PSYCHOLOGIST' && session.user.psychologistId) {
      const schedule = await prisma.psychologistSchedule.create({
        data: {
          psychologistId: session.user.psychologistId,
          dayOfWeek: dayOfWeek !== undefined ? dayOfWeek : null,
          specificDate: specificDate ? new Date(specificDate) : null,
          startTime,
          endTime,
          isOpen: isOpen !== undefined ? isOpen : true,
        },
      })
      return NextResponse.json({ schedule })
    }

    if (type === 'PSYCHIATRIST' && session.user.psychiatristId) {
      const schedule = await prisma.psychiatristSchedule.create({
        data: {
          psychiatristId: session.user.psychiatristId,
          dayOfWeek: dayOfWeek !== undefined ? dayOfWeek : null,
          specificDate: specificDate ? new Date(specificDate) : null,
          startTime,
          endTime,
          isOpen: isOpen !== undefined ? isOpen : true,
        },
      })
      return NextResponse.json({ schedule })
    }

    return NextResponse.json({ error: 'Invalid type or insufficient permissions' }, { status: 400 })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
