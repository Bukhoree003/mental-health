/**
 * PSU API Service
 * เชื่อมต่อกับ API ของมหาวิทยาลัยสงขลานครินทร์
 * เพื่อดึงข้อมูลนักศึกษาและผลการประเมิน DASS-21
 */

import { DassScores, PSUStudentData, getDassLevel } from '@/types'

const PSU_API_BASE = process.env.PSU_API_BASE_URL || 'https://api.psu.ac.th'
const PSU_API_TOKEN = process.env.PSU_API_TOKEN || ''

async function psuFetch(endpoint: string, options?: RequestInit) {
  const response = await fetch(`${PSU_API_BASE}${endpoint}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${PSU_API_TOKEN}`,
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  })

  if (!response.ok) {
    throw new Error(`PSU API error: ${response.status} ${response.statusText}`)
  }

  return response.json()
}

/**
 * ดึงข้อมูลนักศึกษาจาก PSU API
 * (Endpoint จริงต้องขอจากมหาวิทยาลัย)
 */
export async function fetchStudentData(studentCode: string): Promise<PSUStudentData | null> {
  try {
    const data = await psuFetch(`/v1/students/${studentCode}`)
    return mapStudentData(data)
  } catch (error) {
    console.error('Failed to fetch student data:', error)
    // Return mock data in development
    if (process.env.NODE_ENV === 'development') {
      return getMockStudentData(studentCode)
    }
    return null
  }
}

/**
 * ดึงผลการประเมิน DASS-21 ของนักศึกษา
 */
export async function fetchDassResults(studentCode: string): Promise<DassApiResult[]> {
  try {
    const data = await psuFetch(`/v1/dass21/results/${studentCode}`)
    return data.results || []
  } catch (error) {
    console.error('Failed to fetch DASS results:', error)
    if (process.env.NODE_ENV === 'development') {
      return getMockDassResults(studentCode)
    }
    return []
  }
}

/**
 * ตรวจสอบว่านักศึกษาทำแบบประเมิน DASS-21 แล้วหรือยัง
 */
export async function checkDassCompleted(studentCode: string): Promise<boolean> {
  try {
    const results = await fetchDassResults(studentCode)
    return results.length > 0
  } catch {
    return false
  }
}

export interface DassApiResult {
  assessmentDate: string
  depressionScore: number
  anxietyScore: number
  stressScore: number
  rawData?: Record<string, unknown>
}

function mapStudentData(apiData: Record<string, unknown>): PSUStudentData {
  // Map PSU API response to our data structure
  // (ปรับตาม API จริงของมหาวิทยาลัย)
  return {
    studentCode: apiData.student_code as string || apiData.studentCode as string,
    fullNameTh: apiData.name_th as string || apiData.fullNameTh as string,
    fullNameEn: apiData.name_en as string || apiData.fullNameEn as string,
    phone: apiData.phone as string,
    religion: apiData.religion as string,
    faculty: apiData.faculty as string,
    department: apiData.department as string || apiData.major as string,
    year: Number(apiData.year) || undefined,
    campus: apiData.campus as string,
    educationLevel: apiData.education_level as string,
    advisorName: apiData.advisor_name as string,
    educationStatus: apiData.education_status as string,
    gpa: Number(apiData.gpa) || undefined,
  }
}

// Mock data for development
function getMockStudentData(studentCode: string): PSUStudentData {
  return {
    studentCode,
    fullNameTh: `นักศึกษา ทดสอบ (${studentCode})`,
    fullNameEn: `Student Test (${studentCode})`,
    phone: '081-234-5678',
    religion: 'พุทธ',
    faculty: 'คณะวิศวกรรมศาสตร์',
    department: 'วิศวกรรมคอมพิวเตอร์',
    year: 2,
    campus: 'หาดใหญ่',
    educationLevel: 'ปริญญาตรี',
    advisorName: 'ผศ.ดร.วิชัย ทดสอบ',
    educationStatus: 'กำลังศึกษา',
    gpa: 2.85,
    previousSchool: 'โรงเรียนหาดใหญ่วิทยาลัย',
    graduationYear: '2565',
    siblingCount: 2,
    parentData: {
      father: {
        name: 'นายทดสอบ พ่อ',
        occupation: 'รับราชการ',
        income: 25000,
        phone: '082-111-2222',
      },
      mother: {
        name: 'นางทดสอบ แม่',
        occupation: 'ค้าขาย',
        income: 15000,
        phone: '083-333-4444',
      },
    },
    scholarships: [
      { name: 'ทุนเรียนดี มหาวิทยาลัยสงขลานครินทร์', amount: 30000, year: '2567' },
    ],
  }
}

function getMockDassResults(studentCode: string): DassApiResult[] {
  const baseScores = [
    { dep: 8, anx: 6, str: 10, date: '2024-11-01' },
    { dep: 5, anx: 4, str: 8, date: '2024-09-15' },
    { dep: 3, anx: 2, str: 6, date: '2024-07-10' },
  ]

  return baseScores.map((s) => ({
    assessmentDate: s.date,
    depressionScore: s.dep,
    anxietyScore: s.anx,
    stressScore: s.str,
  }))
}
