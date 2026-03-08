'use client'

import { useState } from 'react'
import {
  Box, Typography, Card, CardContent, Chip, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, Paper, Button,
  Dialog, DialogTitle, DialogContent, DialogActions, TextField,
  Select, MenuItem, FormControl, InputLabel, Stack, Alert,
  IconButton, Tooltip
} from '@mui/material'
import { Warning, Event, Person, Visibility } from '@mui/icons-material'
import { SeverityLevel } from '@prisma/client'
import dayjs from 'dayjs'
import 'dayjs/locale/th'
import Link from 'next/link'

dayjs.locale('th')

const levelColors: Record<SeverityLevel, { color: string; bg: string; label: string }> = {
  NORMAL: { color: '#757575', bg: '#f5f5f5', label: 'ปกติ' },
  MILD: { color: '#2e7d32', bg: '#e8f5e9', label: 'เล็กน้อย' },
  MODERATE: { color: '#f9a825', bg: '#fffde7', label: 'ปานกลาง' },
  SEVERE: { color: '#e65100', bg: '#fff3e0', label: 'รุนแรง' },
  VERY_SEVERE: { color: '#c62828', bg: '#ffebee', label: 'รุนแรงมาก' },
}

interface UrgentCase {
  id: string
  studentId: string
  depressionScore: number
  anxietyScore: number
  stressScore: number
  depressionLevel: SeverityLevel
  anxietyLevel: SeverityLevel
  stressLevel: SeverityLevel
  urgencyScore: number
  assessmentDate: string
  student: {
    id: string
    studentCode: string
    fullNameTh?: string
    faculty?: string
    year?: number
  }
}

interface Psychologist {
  id: string
  fullName: string
}

interface Props {
  urgentCases: UrgentCase[]
  psychologists: Psychologist[]
  currentPsychologistId: string
}

function LevelChip({ level }: { level: SeverityLevel }) {
  const info = levelColors[level]
  return <Chip label={info.label} size="small" sx={{ bgcolor: info.bg, color: info.color, fontWeight: 600 }} />
}

export default function UrgentAlertsClient({ urgentCases, psychologists, currentPsychologistId }: Props) {
  const [appointmentDialog, setAppointmentDialog] = useState<{ open: boolean; studentId: string; studentName: string } | null>(null)
  const [appointmentDate, setAppointmentDate] = useState('')
  const [startTime, setStartTime] = useState('')
  const [endTime, setEndTime] = useState('')
  const [psychologistId, setPsychologistId] = useState(currentPsychologistId)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState('')

  const handleCreateAppointment = async () => {
    if (!appointmentDialog) return
    setLoading(true)
    try {
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: appointmentDialog.studentId,
          psychologistId,
          appointmentDate,
          startTime,
          endTime,
          isUrgent: true,
          createdByPsychologist: true,
        }),
      })
      if (res.ok) {
        setSuccess(`สร้างการนัดหมายสำหรับ ${appointmentDialog.studentName} เรียบร้อยแล้ว`)
        setAppointmentDialog(null)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <Box>
      <Stack direction="row" alignItems="center" spacing={2} mb={3}>
        <Warning color="error" sx={{ fontSize: 32 }} />
        <Box>
          <Typography variant="h4" fontWeight={700} color="error.main">
            เคสเร่งด่วน
          </Typography>
          <Typography color="text.secondary">
            นักศึกษาที่มีคะแนนประเมินระดับรุนแรงหรือรุนแรงมาก ({urgentCases.length} ราย)
          </Typography>
        </Box>
      </Stack>

      {success && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>{success}</Alert>}

      {urgentCases.length === 0 ? (
        <Alert severity="success">ไม่มีเคสเร่งด่วนในขณะนี้</Alert>
      ) : (
        <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: 'error.light' }}>
                <TableCell sx={{ fontWeight: 700 }}>ลำดับ</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>นักศึกษา</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>คณะ/ปี</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>ซึมเศร้า</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>วิตกกังวล</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>เครียด</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>วันที่ประเมิน</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>การดำเนินการ</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {urgentCases.map((c, idx) => (
                <TableRow
                  key={c.id}
                  sx={{
                    bgcolor: idx === 0 ? 'rgba(198,40,40,0.04)' : 'inherit',
                    '&:hover': { bgcolor: 'action.hover' },
                  }}
                >
                  <TableCell>
                    <Chip label={idx + 1} size="small" color={idx < 3 ? 'error' : 'default'} />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight={600}>
                      {c.student.fullNameTh || c.student.studentCode}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {c.student.studentCode}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{c.student.faculty || '-'}</Typography>
                    <Typography variant="caption" color="text.secondary">ปีที่ {c.student.year || '-'}</Typography>
                  </TableCell>
                  <TableCell>
                    <Box>
                      <LevelChip level={c.depressionLevel} />
                      <Typography variant="caption" display="block" mt={0.5}>{c.depressionScore} คะแนน</Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box>
                      <LevelChip level={c.anxietyLevel} />
                      <Typography variant="caption" display="block" mt={0.5}>{c.anxietyScore} คะแนน</Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box>
                      <LevelChip level={c.stressLevel} />
                      <Typography variant="caption" display="block" mt={0.5}>{c.stressScore} คะแนน</Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {dayjs(c.assessmentDate).format('D MMM BB')}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Stack direction="row" spacing={1}>
                      <Tooltip title="ดูข้อมูลนักศึกษา">
                        <IconButton
                          size="small"
                          component={Link}
                          href={`/dashboard/psychologist/students/${c.student.studentCode}`}
                        >
                          <Visibility />
                        </IconButton>
                      </Tooltip>
                      <Button
                        size="small"
                        variant="contained"
                        color="error"
                        startIcon={<Event />}
                        onClick={() => setAppointmentDialog({
                          open: true,
                          studentId: c.studentId,
                          studentName: c.student.fullNameTh || c.student.studentCode,
                        })}
                      >
                        นัดหมาย
                      </Button>
                    </Stack>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Create Appointment Dialog */}
      <Dialog
        open={!!appointmentDialog?.open}
        onClose={() => setAppointmentDialog(null)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          <Stack direction="row" alignItems="center" spacing={1}>
            <Event color="primary" />
            <Typography fontWeight={600}>สร้างการนัดหมาย</Typography>
          </Stack>
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" mb={2}>
            นักศึกษา: <strong>{appointmentDialog?.studentName}</strong>
          </Typography>
          <Stack spacing={2} mt={1}>
            <TextField
              fullWidth
              label="วันที่นัดหมาย"
              type="date"
              value={appointmentDate}
              onChange={(e) => setAppointmentDate(e.target.value)}
              InputLabelProps={{ shrink: true }}
              inputProps={{ min: new Date().toISOString().split('T')[0] }}
            />
            <Stack direction="row" spacing={2}>
              <TextField
                fullWidth label="เวลาเริ่มต้น" type="time"
                value={startTime} onChange={(e) => setStartTime(e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
              <TextField
                fullWidth label="เวลาสิ้นสุด" type="time"
                value={endTime} onChange={(e) => setEndTime(e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            </Stack>
            <FormControl fullWidth>
              <InputLabel>นักจิตวิทยาผู้รับผิดชอบ</InputLabel>
              <Select
                value={psychologistId}
                label="นักจิตวิทยาผู้รับผิดชอบ"
                onChange={(e) => setPsychologistId(e.target.value)}
              >
                {psychologists.map((p) => (
                  <MenuItem key={p.id} value={p.id}>{p.fullName}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAppointmentDialog(null)}>ยกเลิก</Button>
          <Button
            variant="contained"
            onClick={handleCreateAppointment}
            disabled={loading || !appointmentDate || !startTime}
          >
            ยืนยันการนัดหมาย
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
