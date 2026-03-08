import { Role, AppointmentStatus, CaseStatus, SeverityLevel } from '@prisma/client'

// NextAuth session augmentation
declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      psuId: string
      role: Role
      displayName: string
      email?: string | null
      name?: string | null
      image?: string | null
      studentId?: string
      psychologistId?: string
      psychiatristId?: string
    }
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    userId: string
    psuId: string
    role: Role
    displayName: string
    studentId?: string
    psychologistId?: string
    psychiatristId?: string
  }
}

// Student types
export interface StudentProfile {
  id: string
  studentCode: string
  fullNameTh?: string
  fullNameEn?: string
  phone?: string
  faculty?: string
  department?: string
  year?: number
  campus?: string
  educationLevel?: string
  religion?: string
  advisorName?: string
  educationStatus?: string
}

// PSU API Student Data (ดึงจาก API มหาวิทยาลัย)
export interface PSUStudentData {
  studentCode: string
  fullNameTh: string
  fullNameEn: string
  phone?: string
  religion?: string
  faculty?: string
  department?: string
  year?: number
  campus?: string
  educationLevel?: string
  advisorName?: string
  educationStatus?: string
  previousSchool?: string
  graduationYear?: string
  disability?: string
  siblingCount?: number
  dormitory?: string
  gpa?: number
  enrollmentData?: string
  parentData?: {
    father?: ParentInfo
    mother?: ParentInfo
    guardian?: ParentInfo
  }
  scholarships?: ScholarshipInfo[]
  studentLoan?: StudentLoanInfo
  disciplinaryRecords?: DisciplinaryRecord[]
  activities?: ActivityRecord[]
}

export interface ParentInfo {
  name?: string
  phone?: string
  occupation?: string
  income?: number
  address?: string
  maritalStatus?: string
}

export interface ScholarshipInfo {
  name: string
  amount?: number
  year?: string
}

export interface StudentLoanInfo {
  contractNo?: string
  amount?: number
  status?: string
}

export interface DisciplinaryRecord {
  date: string
  issue: string
  result: string
}

export interface ActivityRecord {
  name: string
  year: string
  role?: string
}

// DASS-21 types
export interface DassScores {
  depressionScore: number
  anxietyScore: number
  stressScore: number
}

export const DASS_LEVELS = {
  depression: {
    NORMAL: { min: 0, max: 4, label: 'ปกติ', color: '#ffffff', bgColor: '#f5f5f5' },
    MILD: { min: 5, max: 6, label: 'เล็กน้อย', color: '#2e7d32', bgColor: '#e8f5e9' },
    MODERATE: { min: 7, max: 10, label: 'ปานกลาง', color: '#f9a825', bgColor: '#fffde7' },
    SEVERE: { min: 11, max: 13, label: 'รุนแรง', color: '#e65100', bgColor: '#fff3e0' },
    VERY_SEVERE: { min: 14, max: 999, label: 'รุนแรงมาก', color: '#c62828', bgColor: '#ffebee' },
  },
  anxiety: {
    NORMAL: { min: 0, max: 3, label: 'ปกติ', color: '#ffffff', bgColor: '#f5f5f5' },
    MILD: { min: 4, max: 5, label: 'เล็กน้อย', color: '#2e7d32', bgColor: '#e8f5e9' },
    MODERATE: { min: 6, max: 7, label: 'ปานกลาง', color: '#f9a825', bgColor: '#fffde7' },
    SEVERE: { min: 8, max: 9, label: 'รุนแรง', color: '#e65100', bgColor: '#fff3e0' },
    VERY_SEVERE: { min: 10, max: 999, label: 'รุนแรงมาก', color: '#c62828', bgColor: '#ffebee' },
  },
  stress: {
    NORMAL: { min: 0, max: 7, label: 'ปกติ', color: '#ffffff', bgColor: '#f5f5f5' },
    MILD: { min: 8, max: 9, label: 'เล็กน้อย', color: '#2e7d32', bgColor: '#e8f5e9' },
    MODERATE: { min: 10, max: 12, label: 'ปานกลาง', color: '#f9a825', bgColor: '#fffde7' },
    SEVERE: { min: 13, max: 16, label: 'รุนแรง', color: '#e65100', bgColor: '#fff3e0' },
    VERY_SEVERE: { min: 17, max: 999, label: 'รุนแรงมาก', color: '#c62828', bgColor: '#ffebee' },
  },
}

export function getDassLevel(
  dimension: 'depression' | 'anxiety' | 'stress',
  score: number
): SeverityLevel {
  const levels = DASS_LEVELS[dimension]
  if (score <= levels.NORMAL.max) return 'NORMAL'
  if (score <= levels.MILD.max) return 'MILD'
  if (score <= levels.MODERATE.max) return 'MODERATE'
  if (score <= levels.SEVERE.max) return 'SEVERE'
  return 'VERY_SEVERE'
}

export function isUrgentCase(result: DassScores): boolean {
  const depressionLevel = getDassLevel('depression', result.depressionScore)
  const anxietyLevel = getDassLevel('anxiety', result.anxietyScore)
  const stressLevel = getDassLevel('stress', result.stressScore)
  return (
    depressionLevel === 'SEVERE' ||
    depressionLevel === 'VERY_SEVERE' ||
    anxietyLevel === 'SEVERE' ||
    anxietyLevel === 'VERY_SEVERE' ||
    stressLevel === 'SEVERE' ||
    stressLevel === 'VERY_SEVERE'
  )
}

export function getUrgencyScore(result: DassScores): number {
  // คำนวณคะแนนความรุนแรงรวมเพื่อเรียงลำดับ
  const levelToScore = (level: SeverityLevel) => {
    const map = { NORMAL: 0, MILD: 1, MODERATE: 2, SEVERE: 3, VERY_SEVERE: 4 }
    return map[level]
  }
  return (
    levelToScore(getDassLevel('depression', result.depressionScore)) +
    levelToScore(getDassLevel('anxiety', result.anxietyScore)) +
    levelToScore(getDassLevel('stress', result.stressScore))
  )
}

// Appointment types
export interface AppointmentWithDetails {
  id: string
  studentId: string
  psychologistId?: string
  appointmentDate?: Date
  startTime?: string
  endTime?: string
  status: AppointmentStatus
  problemCategory?: string
  problemDetail?: string
  isUrgent: boolean
  createdAt: Date
  updatedAt: Date
  student?: StudentProfile
  psychologist?: { id: string; fullName: string }
}

// Problem categories
export const PROBLEM_CATEGORIES = [
  'ความเครียด/ความวิตกกังวล',
  'ภาวะซึมเศร้า',
  'ปัญหาความสัมพันธ์',
  'ปัญหาการเรียน/ผลการเรียน',
  'ปัญหาการเงิน',
  'ปัญหาครอบครัว',
  'ปัญหาการปรับตัว',
  'ปัญหาการนอนหลับ',
  'อื่นๆ',
]

export const SERVICE_TYPES = [
  'การให้คำปรึกษาเชิงจิตวิทยาแบบรายบุคคล',
  'การให้คำปรึกษาแบบกลุ่ม',
  'การประเมินทางจิตวิทยา',
  'การบำบัดพฤติกรรมทางปัญญา (CBT)',
  'การให้คำปรึกษาวิกฤต',
  'การส่งต่อผู้เชี่ยวชาญ',
  'อื่นๆ',
]
