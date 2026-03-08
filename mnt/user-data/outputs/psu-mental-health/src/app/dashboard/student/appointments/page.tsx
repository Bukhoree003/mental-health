'use client'

import { useState, useEffect } from 'react'
import {
  Box, Typography, Button, Card, CardContent, Chip, Stack,
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Select, MenuItem, FormControl, InputLabel,
  Alert, Table, TableBody, TableCell, TableHead, TableRow, Paper
} from '@mui/material'
import { Add, Edit, Cancel, Event } from '@mui/icons-material'
import { AppointmentStatus } from '@prisma/client'
import { PROBLEM_CATEGORIES } from '@/types'
import dayjs from 'dayjs'
import 'dayjs/locale/th'

dayjs.locale('th')

const STATUS_LABELS: Record<AppointmentStatus, { label: string; color: 'default' | 'warning' | 'success' | 'error' | 'info' | 'primary' }> = {
  PENDING: { label: 'รอดำเนินการ', color: 'warning' },
  SCHEDULED: { label: 'กำหนดวันแล้ว', color: 'info' },
  CONFIRMED: { label: 'ยืนยันแล้ว', color: 'success' },
  COMPLETED: { label: 'เสร็จสิ้น', color: 'default' },
  CANCELLED: { label: 'ยกเลิก', color: 'error' },
  RESCHEDULED: { label: 'เปลี่ยนวันเวลา', color: 'warning' },
}

export default function StudentAppointmentsPage() {
  const [appointments, setAppointments] = useState<Record<string, unknown>[]>([])
  const [loading, setLoading] = useState(true)
  const [createDialog, setCreateDialog] = useState(false)
  const [cancelDialog, setCancelDialog] = useState<string | null>(null)
  const [cancelReason, setCancelReason] = useState('')
  const [form, setForm] = useState({ problemCategory: '', problemDetail: '' })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    fetch('/api/appointments')
      .then((r) => r.json())
      .then((d) => { setAppointments(d); setLoading(false) })
  }, [])

  const handleCreate = async () => {
    setError('')
    const res = await fetch('/api/appointments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    const data = await res.json()
    if (res.ok) {
      setAppointments([data, ...appointments])
      setCreateDialog(false)
      setSuccess('ส่งคำขอนัดหมายเรียบร้อยแล้ว นักจิตวิทยาจะดำเนินการยืนยันในภายหลัง')
    } else {
      setError(data.error || 'เกิดข้อผิดพลาด')
    }
  }

  const handleCancel = async (id: string) => {
    const res = await fetch(`/api/appointments/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'CANCELLED', cancelReason }),
    })
    if (res.ok) {
      setAppointments(appointments.map((a) =>
        (a as Record<string, unknown>).id === id ? { ...a, status: 'CANCELLED' } : a
      ))
      setCancelDialog(null)
      setSuccess('ยกเลิกการนัดหมายเรียบร้อยแล้ว')
    }
  }

  const handleConfirm = async (id: string) => {
    const res = await fetch(`/api/appointments/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'CONFIRMED' }),
    })
    if (res.ok) {
      setAppointments(appointments.map((a) =>
        (a as Record<string, unknown>).id === id ? { ...a, status: 'CONFIRMED' } : a
      ))
      setSuccess('ยืนยันการนัดหมายเรียบร้อยแล้ว')
    }
  }

  return (
    <Box>
      <Stack direction="row" alignItems="center" justifyContent="space-between" mb={3}>
        <Box>
          <Typography variant="h4" fontWeight={700} color="primary.main">การนัดหมาย</Typography>
          <Typography color="text.secondary">ประวัติและการจัดการการนัดหมายของคุณ</Typography>
        </Box>
        <Button variant="contained" startIcon={<Add />} onClick={() => setCreateDialog(true)}>
          ขอนัดหมายใหม่
        </Button>
      </Stack>

      {success && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>{success}</Alert>}
      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}

      {appointments.length === 0 && !loading ? (
        <Alert severity="info">ยังไม่มีการนัดหมาย กดปุ่ม "ขอนัดหมายใหม่" เพื่อนัดหมายรับคำปรึกษา</Alert>
      ) : (
        <Paper sx={{ borderRadius: 2, overflow: 'hidden' }}>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: 'primary.main' }}>
                <TableCell sx={{ color: 'white', fontWeight: 700 }}>วันที่/เวลา</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 700 }}>ปัญหา</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 700 }}>สถานะ</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 700 }}>การดำเนินการ</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {appointments.map((appt) => {
                const a = appt as Record<string, unknown>
                const status = a.status as AppointmentStatus
                const canConfirm = status === 'SCHEDULED'
                const canCancel = !['COMPLETED', 'CANCELLED'].includes(status)
                return (
                  <TableRow key={a.id as string} hover>
                    <TableCell>
                      {a.appointmentDate
                        ? dayjs(a.appointmentDate as string).format('D MMM BBBB')
                        : 'รอการกำหนดวัน'}
                      {a.startTime && <Typography variant="caption" display="block" color="text.secondary">{a.startTime as string} น.</Typography>}
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{a.problemCategory as string || '-'}</Typography>
                      {a.problemDetail && (
                        <Typography variant="caption" color="text.secondary" noWrap sx={{ maxWidth: 200, display: 'block' }}>
                          {a.problemDetail as string}
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={STATUS_LABELS[status]?.label || status}
                        color={STATUS_LABELS[status]?.color || 'default'}
                        size="small"
                      />
                      {a.isUrgent && <Chip label="เร่งด่วน" color="error" size="small" sx={{ ml: 0.5 }} />}
                    </TableCell>
                    <TableCell>
                      <Stack direction="row" spacing={1}>
                        {canConfirm && (
                          <Button size="small" variant="contained" color="success" onClick={() => handleConfirm(a.id as string)}>
                            ยืนยัน
                          </Button>
                        )}
                        {canCancel && (
                          <Button size="small" variant="outlined" color="error" startIcon={<Cancel />} onClick={() => setCancelDialog(a.id as string)}>
                            ยกเลิก
                          </Button>
                        )}
                      </Stack>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </Paper>
      )}

      {/* Create Appointment Dialog */}
      <Dialog open={createDialog} onClose={() => setCreateDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>ขอนัดหมายรับคำปรึกษา</DialogTitle>
        <DialogContent>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          <Stack spacing={2} mt={1}>
            <FormControl fullWidth>
              <InputLabel>ประเภทปัญหา</InputLabel>
              <Select
                value={form.problemCategory}
                label="ประเภทปัญหา"
                onChange={(e) => setForm({ ...form, problemCategory: e.target.value })}
              >
                {PROBLEM_CATEGORIES.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
              </Select>
            </FormControl>
            <TextField
              fullWidth multiline rows={3}
              label="รายละเอียดปัญหา (ไม่บังคับ)"
              value={form.problemDetail}
              onChange={(e) => setForm({ ...form, problemDetail: e.target.value })}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateDialog(false)}>ยกเลิก</Button>
          <Button variant="contained" onClick={handleCreate} disabled={!form.problemCategory}>
            ส่งคำขอนัดหมาย
          </Button>
        </DialogActions>
      </Dialog>

      {/* Cancel Dialog */}
      <Dialog open={!!cancelDialog} onClose={() => setCancelDialog(null)} maxWidth="sm" fullWidth>
        <DialogTitle>ยืนยันการยกเลิกการนัดหมาย</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth multiline rows={2}
            label="เหตุผลในการยกเลิก"
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            sx={{ mt: 1 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCancelDialog(null)}>ไม่ยกเลิก</Button>
          <Button variant="contained" color="error" onClick={() => handleCancel(cancelDialog!)}>
            ยืนยันการยกเลิก
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
