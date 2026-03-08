import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { prisma } from '@/lib/prisma'
import { sendNotification, logAudit } from '@/lib/auth'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  let referrals

  if (session.user.psychologistId) {
    referrals = await prisma.referral.findMany({
      where: { psychologistId: session.user.psychologistId },
      include: {
        caseFile: { include: { student: true } },
        psychiatrist: true,
      },
      orderBy: { createdAt: 'desc' },
    })
  } else if (session.user.psychiatristId) {
    referrals = await prisma.referral.findMany({
      where: { psychiatristId: session.user.psychiatristId },
      include: {
        caseFile: { include: { student: true } },
        psychologist: true,
      },
      orderBy: { createdAt: 'desc' },
    })
  } else {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  return NextResponse.json({ referrals })
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.psychologistId) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const body = await req.json()
  const { caseFileId, psychiatristId, appointmentDate, startTime, endTime, reason, responsiblePsychologistId } = body

  try {
    const referral = await prisma.referral.create({
      data: {
        caseFileId,
        psychologistId: responsiblePsychologistId || session.user.psychologistId,
        psychiatristId,
        appointmentDate: appointmentDate ? new Date(appointmentDate) : null,
        startTime,
        endTime,
        reason,
        createdBy: session.user.id,
        status: 'SCHEDULED',
      },
      include: {
        caseFile: { include: { student: { include: { user: true } } } },
        psychologist: { include: { user: true } },
        psychiatrist: { include: { user: true } },
      },
    })

    // Update case file status
    await prisma.caseFile.update({
      where: { id: caseFileId },
      data: { status: 'REFERRED_PSYCHIATRIST' },
    })

    // Notify student
    if (referral.caseFile.student?.userId) {
      await sendNotification({
        userId: referral.caseFile.student.userId,
        title: 'ถูกส่งต่อไปยังจิตแพทย์',
        message: `นักจิตวิทยาได้ส่งต่อกรณีของคุณไปยังจิตแพทย์${appointmentDate ? ` นัดหมายวันที่ ${new Date(appointmentDate).toLocaleDateString('th-TH')} เวลา ${startTime}` : ''}`,
        type: 'APPOINTMENT',
        relatedId: referral.id,
        relatedType: 'Referral',
      })
    }

    // Notify psychiatrist
    if (referral.psychiatrist?.userId) {
      await sendNotification({
        userId: referral.psychiatrist.userId,
        title: 'มีการส่งต่อผู้ป่วยรายใหม่',
        message: `มีการส่งต่อนักศึกษา ${referral.caseFile.student?.fullNameTh || ''} มาให้คุณ`,
        type: 'APPOINTMENT',
        relatedId: referral.id,
        relatedType: 'Referral',
      })
    }

    // Notify responsible psychologist (if different from current)
    if (responsiblePsychologistId && responsiblePsychologistId !== session.user.psychologistId) {
      const respPsych = await prisma.psychologist.findUnique({ where: { id: responsiblePsychologistId } })
      if (respPsych?.userId) {
        await sendNotification({
          userId: respPsych.userId,
          title: 'ได้รับมอบหมายนัดหมายส่งต่อจิตแพทย์',
          message: `คุณได้รับมอบหมายให้ร่วมนัดหมายส่งต่อนักศึกษา ${referral.caseFile.student?.fullNameTh || ''}`,
          type: 'APPOINTMENT',
          relatedId: referral.id,
          relatedType: 'Referral',
        })
      }
    }

    await logAudit({
      userId: session.user.id,
      action: 'CREATE_REFERRAL',
      entityType: 'Referral',
      entityId: referral.id,
      description: `ส่งต่อนักศึกษาไปยังจิตแพทย์`,
    })

    return NextResponse.json({ referral })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
