import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAuth } from '@/lib/auth'
import { Role } from '@prisma/client'
import { fetchStudentData } from '@/lib/psu-api'

export const GET = withAuth(async (req, session) => {
  const studentCode = req.url.split('/').slice(-2, -1)[0]

  // Students can only view their own profile
  if (session.user.role === Role.STUDENT) {
    const student = await prisma.student.findUnique({
      where: { id: session.user.studentId },
    })
    if (student?.studentCode !== studentCode) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }
  }

  let student = await prisma.student.findUnique({ where: { studentCode } })

  if (!student) {
    return NextResponse.json({ error: 'Student not found' }, { status: 404 })
  }

  // Fetch fresh data from PSU API
  const psuApiData = await fetchStudentData(studentCode)

  if (psuApiData) {
    student = await prisma.student.update({
      where: { studentCode },
      data: {
        fullNameTh: psuApiData.fullNameTh,
        fullNameEn: psuApiData.fullNameEn,
        phone: psuApiData.phone,
        faculty: psuApiData.faculty,
        department: psuApiData.department,
        year: psuApiData.year,
        campus: psuApiData.campus,
        educationLevel: psuApiData.educationLevel,
        religion: psuApiData.religion,
        advisorName: psuApiData.advisorName,
        educationStatus: psuApiData.educationStatus,
      },
    })
  }

  return NextResponse.json({ ...student, psuApiData })
})
