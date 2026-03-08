import { getServerSession } from 'next-auth'
import { NextRequest, NextResponse } from 'next/server'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { Role } from '@prisma/client'
import { prisma } from './prisma'

export async function getSession() {
  return await getServerSession(authOptions)
}

export async function requireAuth(allowedRoles?: Role[]) {
  const session = await getSession()

  if (!session?.user) {
    return { error: 'Unauthorized', status: 401 }
  }

  if (allowedRoles && !allowedRoles.includes(session.user.role)) {
    return { error: 'Forbidden', status: 403 }
  }

  return { session }
}

export async function logAudit({
  userId,
  action,
  entityType,
  entityId,
  oldData,
  newData,
  description,
  request,
}: {
  userId: string
  action: string
  entityType: string
  entityId?: string
  oldData?: unknown
  newData?: unknown
  description?: string
  request?: NextRequest
}) {
  try {
    await prisma.auditLog.create({
      data: {
        userId,
        action,
        entityType,
        entityId,
        oldData: oldData ? JSON.parse(JSON.stringify(oldData)) : undefined,
        newData: newData ? JSON.parse(JSON.stringify(newData)) : undefined,
        description,
        ipAddress: request?.headers.get('x-forwarded-for') || request?.ip,
        userAgent: request?.headers.get('user-agent'),
      },
    })
  } catch (error) {
    console.error('Audit log error:', error)
  }
}

export async function sendNotification({
  userId,
  title,
  message,
  type,
  relatedId,
  relatedType,
}: {
  userId: string
  title: string
  message: string
  type: 'APPOINTMENT' | 'ALERT' | 'REMINDER' | 'SYSTEM'
  relatedId?: string
  relatedType?: string
}) {
  try {
    await prisma.notification.create({
      data: { userId, title, message, type, relatedId, relatedType },
    })
  } catch (error) {
    console.error('Notification error:', error)
  }
}

// Middleware helper สำหรับ API routes
export function withAuth(
  handler: (req: NextRequest, session: NonNullable<Awaited<ReturnType<typeof getSession>>>) => Promise<NextResponse>,
  allowedRoles?: Role[]
) {
  return async (req: NextRequest) => {
    const session = await getSession()

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    if (allowedRoles && !allowedRoles.includes(session.user.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    return handler(req, session)
  }
}
