'use client'

import { useState, useEffect, useCallback } from 'react'
import {
  Box, Typography, TextField, Autocomplete, Card, CardContent,
  Grid, Divider, Chip, Stack, CircularProgress, Tab, Tabs,
  Table, TableBody, TableCell, TableRow, Alert
} from '@mui/material'
import { Search, Person, School, Phone, Family_restroom } from '@mui/icons-material'
import { PSUStudentData } from '@/types'
import dayjs from 'dayjs'

interface StudentOption {
  id: string
  studentCode: string
  fullNameTh?: string
  faculty?: string
  year?: number
}

function InfoRow({ label, value }: { label: string; value?: string | number | null }) {
  if (!value && value !== 0) return null
  return (
    <TableRow>
      <TableCell sx={{ fontWeight: 600, color: 'text.secondary', width: '40%', py: 1 }}>{label}</TableCell>
      <TableCell sx={{ py: 1 }}>{value}</TableCell>
    </TableRow>
  )
}

export default function StudentSearchPage() {
  const [query, setQuery] = useState('')
  const [options, setOptions] = useState<StudentOption[]>([])
  const [selected, setSelected] = useState<StudentOption | null>(null)
  const [studentData, setStudentData] = useState<PSUStudentData | null>(null)
  const [loading, setLoading] = useState(false)
  const [tab, setTab] = useState(0)

  useEffect(() => {
    if (query.length < 2) { setOptions([]); return }
    const timer = setTimeout(async () => {
      const res = await fetch(`/api/students?q=${encodeURIComponent(query)}`)
      const data = await res.json()
      setOptions(data)
    }, 300)
    return () => clearTimeout(timer)
  }, [query])

  const handleSelect = async (option: StudentOption | null) => {
    setSelected(option)
    if (!option) { setStudentData(null); return }
    setLoading(true)
    try {
      const res = await fetch(`/api/students/${option.studentCode}`)
      const data = await res.json()
      setStudentData(data.psuApiData || data)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Box>
      <Typography variant="h4" fontWeight={700} color="primary.main" mb={1}>ค้นหาข้อมูลนักศึกษา</Typography>
      <Typography color="text.secondary" mb={3}>ค้นหาด้วยรหัสนักศึกษาหรือชื่อ-สกุล</Typography>

      <Autocomplete
        options={options}
        getOptionLabel={(o) => `${o.studentCode} - ${o.fullNameTh || ''}`}
        renderOption={(props, o) => (
          <li {...props} key={o.id}>
            <Box>
              <Typography variant="body2" fontWeight={600}>{o.studentCode}</Typography>
              <Typography variant="caption" color="text.secondary">
                {o.fullNameTh} • {o.faculty} • ปีที่ {o.year}
              </Typography>
            </Box>
          </li>
        )}
        onInputChange={(_, v) => setQuery(v)}
        onChange={(_, v) => handleSelect(v)}
        renderInput={(params) => (
          <TextField
            {...params}
            label="ค้นหานักศึกษา (รหัส/ชื่อ)"
            placeholder="พิมพ์รหัสนักศึกษาหรือชื่อ..."
            InputProps={{ ...params.InputProps, startAdornment: <Search color="action" sx={{ mr: 1 }} /> }}
            sx={{ mb: 3, maxWidth: 500 }}
          />
        )}
        noOptionsText="ไม่พบนักศึกษา"
        loadingText="กำลังค้นหา..."
      />

      {loading && <CircularProgress />}

      {studentData && (
        <Card>
          <CardContent>
            <Stack direction="row" alignItems="center" spacing={2} mb={2}>
              <Person sx={{ fontSize: 40, color: 'primary.main' }} />
              <Box>
                <Typography variant="h5" fontWeight={700}>{studentData.fullNameTh}</Typography>
                <Typography color="text.secondary">{studentData.fullNameEn}</Typography>
                <Stack direction="row" spacing={1} mt={0.5}>
                  <Chip label={studentData.studentCode} size="small" color="primary" />
                  <Chip label={studentData.faculty || '-'} size="small" />
                  <Chip label={`ปีที่ ${studentData.year || '-'}`} size="small" />
                </Stack>
              </Box>
            </Stack>

            <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2 }}>
              <Tab label="ข้อมูลทั่วไป" />
              <Tab label="ข้อมูลครอบครัว" />
              <Tab label="ผลการเรียน" />
              <Tab label="ประวัติการรักษา" />
            </Tabs>

            {tab === 0 && (
              <Table size="small">
                <TableBody>
                  <InfoRow label="รหัสนักศึกษา" value={studentData.studentCode} />
                  <InfoRow label="ชื่อ-สกุล (ไทย)" value={studentData.fullNameTh} />
                  <InfoRow label="ชื่อ-สกุล (อังกฤษ)" value={studentData.fullNameEn} />
                  <InfoRow label="หมายเลขโทรศัพท์" value={studentData.phone} />
                  <InfoRow label="ศาสนา" value={studentData.religion} />
                  <InfoRow label="คณะ" value={studentData.faculty} />
                  <InfoRow label="ภาควิชา/สาขา" value={studentData.department} />
                  <InfoRow label="ชั้นปี" value={studentData.year} />
                  <InfoRow label="วิทยาเขต" value={studentData.campus} />
                  <InfoRow label="ระดับการศึกษา" value={studentData.educationLevel} />
                  <InfoRow label="อาจารย์ที่ปรึกษา" value={studentData.advisorName} />
                  <InfoRow label="สถานะทางการศึกษา" value={studentData.educationStatus} />
                  <InfoRow label="สถาบันที่จบก่อนเข้าศึกษา" value={studentData.previousSchool} />
                  <InfoRow label="ปีที่จบการศึกษา" value={studentData.graduationYear} />
                  <InfoRow label="จำนวนพี่น้อง" value={studentData.siblingCount} />
                  <InfoRow label="ความพิการ" value={studentData.disability} />
                  <InfoRow label="หอพัก" value={studentData.dormitory} />
                </TableBody>
              </Table>
            )}

            {tab === 1 && studentData.parentData && (
              <Grid container spacing={2}>
                {[
                  { label: 'บิดา', data: studentData.parentData.father },
                  { label: 'มารดา', data: studentData.parentData.mother },
                  { label: 'ผู้ปกครอง', data: studentData.parentData.guardian },
                ].filter(p => p.data).map((parent) => (
                  <Grid item xs={12} md={4} key={parent.label}>
                    <Typography variant="subtitle2" fontWeight={600} mb={1}>{parent.label}</Typography>
                    <Table size="small">
                      <TableBody>
                        <InfoRow label="ชื่อ-สกุล" value={parent.data?.name} />
                        <InfoRow label="โทรศัพท์" value={parent.data?.phone} />
                        <InfoRow label="อาชีพ" value={parent.data?.occupation} />
                        <InfoRow label="รายได้" value={parent.data?.income ? `${parent.data.income.toLocaleString()} บาท/เดือน` : undefined} />
                        <InfoRow label="ที่อยู่" value={parent.data?.address} />
                        <InfoRow label="สถานภาพสมรส" value={parent.data?.maritalStatus} />
                      </TableBody>
                    </Table>
                  </Grid>
                ))}
              </Grid>
            )}

            {tab === 2 && (
              <Box>
                <Table size="small">
                  <TableBody>
                    <InfoRow label="เกรดเฉลี่ยสะสม" value={studentData.gpa} />
                  </TableBody>
                </Table>
                {studentData.scholarships && studentData.scholarships.length > 0 && (
                  <Box mt={2}>
                    <Typography variant="subtitle2" fontWeight={600} mb={1}>ทุนการศึกษา</Typography>
                    {studentData.scholarships.map((s, i) => (
                      <Chip key={i} label={`${s.name} (${s.year})`} sx={{ mr: 1, mb: 1 }} />
                    ))}
                  </Box>
                )}
              </Box>
            )}

            {tab === 3 && (
              <Alert severity="info">
                ประวัติการเข้ารับบริการจะแสดงหลังจากมีการบันทึกในระบบ
              </Alert>
            )}
          </CardContent>
        </Card>
      )}
    </Box>
  )
}
