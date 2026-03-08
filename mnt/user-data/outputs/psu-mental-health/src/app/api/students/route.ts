import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAuth } from '@/lib/auth'
import { Role } from '@prisma/client'
import { fetchStudentData } from '@/lib/psu-api'

// GET /api/students?q=search
export const GET = withAuth(async (req, session) => {
  if (session.user.role === Role.STUDENT) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { searchParams } = new URL(req.url)
  const q = searchParams.get('q')

  if (!q || q.length < 2) {
    return NextResponse.json([])
  }

  const students = await prisma.student.findMany({
    where: {
      OR: [
        { studentCode: { contains: q } },
        { fullNameTh: { contains: q } },
        { fullNameEn: { contains: q } },
      ],
    },
    take: 10,
    select: {
      id: true,
      studentCode: true,
      fullNameTh: true,
      fullNameEn: true,
      faculty: true,
      year: true,
    },
  })

  return NextResponse.json(students)
})

// GET /api/students/[studentCode]
export async function getStudentProfile(studentCode: string) {
  const student = await prisma.student.findUnique({ where: { studentCode } })
  if (!student) return null

  // Try to get fresh data from PSU API
  const apiData = await fetchStudentData(studentCode)

  if (apiData) {
    // Update local DB with latest info
    await prisma.student.update({
      where: { studentCode },
      data: {
        fullNameTh: apiData.fullNameTh,
        fullNameEn: apiData.fullNameEn,
        phone: apiData.phone,
        faculty: apiData.faculty,
        department: apiData.department,
        year: apiData.year,
        campus: apiData.campus,
        educationLevel: apiData.educationLevel,
        religion: apiData.religion,
        advisorName: apiData.advisorName,
        educationStatus: apiData.educationStatus,
      },
    })
  }

  return { ...student, psuApiData: apiData }
}
