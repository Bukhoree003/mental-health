import NextAuth, { type NextAuthOptions } from 'next-auth'
import { prisma } from '@/lib/prisma'
import { Role } from '@prisma/client'

// PSU OAuth Provider
const PSUProvider = {
  id: 'psu',
  name: 'PSU Passport',
  type: 'oauth' as const,
  clientId: process.env.PSU_CLIENT_ID!,
  clientSecret: process.env.PSU_CLIENT_SECRET!,
  authorization: {
    url: process.env.PSU_AUTHORIZATION_URL!,
    params: { scope: 'openid profile email' },
  },
  token: process.env.PSU_TOKEN_URL!,
  userinfo: process.env.PSU_USERINFO_URL!,
  profile(profile: Record<string, unknown>) {
    return {
      id: profile.sub as string,
      name: (profile.name as string) || (profile.display_name as string),
      email: profile.email as string,
      psuId: (profile.username as string) || (profile.sub as string),
      userType: profile.user_type as string, // 'student' | 'staff'
    }
  },
  checks: ['pkce', 'state'],
}

export const authOptions: NextAuthOptions = {
  providers: [PSUProvider],
  session: {
    strategy: 'jwt',
    maxAge: 8 * 60 * 60, // 8 ชั่วโมง
  },
  pages: {
    signIn: '/login',
    error: '/login',
  },
  callbacks: {
    async signIn({ user, account }) {
      if (!user?.email && !user?.id) return false

      try {
        const psuId = (user as unknown as { psuId: string }).psuId || user.id

        // ค้นหา User ในระบบ
        let dbUser = await prisma.user.findUnique({ where: { psuId } })

        if (!dbUser) {
          // ตรวจสอบว่าเป็นนักศึกษาหรือบุคลากร
          // นักศึกษา: psuId เป็นตัวเลขล้วน (รหัสนักศึกษา)
          const isStudent = /^\d{10,}$/.test(psuId)
          const userType = (user as unknown as { userType: string }).userType

          let role: Role = Role.STUDENT
          if (!isStudent || userType === 'staff') {
            // บุคลากร - ตรวจสอบว่าเป็นนักจิตวิทยาหรือจิตแพทย์
            // โดย default จะไม่อนุญาตบุคลากรทั่วไปเข้าระบบ
            // ต้องมีการเพิ่มสิทธิ์โดย admin ก่อน
            return '/login?error=AccessDenied'
          }

          dbUser = await prisma.user.create({
            data: {
              psuId,
              email: user.email,
              role,
              displayName: user.name,
              isActive: true,
            },
          })

          if (role === Role.STUDENT) {
            // สร้าง Student record
            const studentCode = psuId
            await prisma.student.create({
              data: {
                userId: dbUser.id,
                studentCode,
                fullNameTh: user.name,
              },
            })
          }
        }

        if (!dbUser.isActive) return false

        // บันทึก last login
        await prisma.user.update({
          where: { id: dbUser.id },
          data: { lastLoginAt: new Date() },
        })

        // บันทึก Audit Log
        await prisma.auditLog.create({
          data: {
            userId: dbUser.id,
            action: 'LOGIN',
            entityType: 'Session',
            description: `${dbUser.displayName} (${dbUser.psuId}) เข้าสู่ระบบ`,
          },
        })

        // บันทึก Session
        if (account) {
          await prisma.session.create({
            data: {
              userId: dbUser.id,
              accessToken: account.access_token || '',
              refreshToken: account.refresh_token,
              expiresAt: new Date(Date.now() + 8 * 60 * 60 * 1000),
            },
          })
        }

        return true
      } catch (error) {
        console.error('SignIn error:', error)
        return false
      }
    },

    async jwt({ token, user }) {
      if (user) {
        const psuId = (user as unknown as { psuId: string }).psuId || user.id
        const dbUser = await prisma.user.findUnique({
          where: { psuId },
          include: {
            student: true,
            psychologist: true,
            psychiatrist: true,
          },
        })
        if (dbUser) {
          token.userId = dbUser.id
          token.psuId = dbUser.psuId
          token.role = dbUser.role
          token.displayName = dbUser.displayName
          token.studentId = dbUser.student?.id
          token.psychologistId = dbUser.psychologist?.id
          token.psychiatristId = dbUser.psychiatrist?.id
        }
      }
      return token
    },

    async session({ session, token }) {
      if (token) {
        session.user = {
          ...session.user,
          id: token.userId as string,
          psuId: token.psuId as string,
          role: token.role as Role,
          displayName: token.displayName as string,
          studentId: token.studentId as string | undefined,
          psychologistId: token.psychologistId as string | undefined,
          psychiatristId: token.psychiatristId as string | undefined,
        }
      }
      return session
    },

    async redirect({ url, baseUrl }) {
      // Redirect ตาม role หลัง login
      if (url.startsWith(baseUrl)) return url
      return baseUrl
    },
  },
  events: {
    async signOut({ token }) {
      if (token?.userId) {
        await prisma.auditLog.create({
          data: {
            userId: token.userId as string,
            action: 'LOGOUT',
            entityType: 'Session',
            description: 'ออกจากระบบ',
          },
        })
      }
    },
  },
}

export default NextAuth(authOptions)
