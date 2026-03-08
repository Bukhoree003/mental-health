'use client'

import { useState } from 'react'
import {
  Box, Typography, Card, CardContent, Chip, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, Paper, Button,
  Dialog, DialogTitle, DialogContent, DialogActions, Select,
  MenuItem, FormControl, InputLabel, Stack, Alert, IconButton, Tabs, Tab
} from '@mui/material'
import { Event, Person, CheckCircle, Cancel, Schedule } from '@mui/icons-material'
import { DatePicker, TimePicker } from '@mui/x-date-pickers'
import dayjs, { Dayjs } from 'dayjs'
import 'dayjs/locale/th'

dayjs.locale('th')

const statusColors: Record<string, 'warning' | 'info' | 'success' | 'error' | 'default'> = {
  PENDING: 'warning',
  SCHEDULED: 'info',
  CONFIRMED: 'success',
  COMPLETED: 'default',
  CANCELLED: 'error',
}

const statusLabels: Record<string, string> = {
  PENDING: 'รอดำเนินการ',
  SCHEDULED: 'นัดหมายแล้ว',
  CONFIRMED: 'ยืนยันแล้ว',
  COMPLETED: 'เสร็จสิ้น',
  CANCELLED: 'ยกเลิก',
}

interface Props {
  appointments: any[]
  psychologists: any[]
  currentPsychologistId: string
}

export default function PsychologistAppointmentsClient({ appointments, psychologists, currentPsychologistId }: Props) {
  const [tab, setTab] = useState(0)
  const [scheduleDialog, setScheduleDialog] = useState(false)
  const [selectedAppointment, setSelectedAppointment] = useState<any>(null)
  const [selectedDate, setSelectedDate] = useState<Dayjs | null>(null)
  const [selectedStartTime, setSelectedStartTime] = useState<Dayjs | null>(null)
  const [selectedEndTime, setSelectedEndTime] = useState<Dayjs | null>(null)
  const [assignedPsychologist, setAssignedPsychologist] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [localAppointments, setLocalAppointments] = useState(appointments)

  const pending = localAppointments.filter((a: any) => a.status === 'PENDING')
  const scheduled = localAppointments.filter((a: any) => ['SCHEDULED', 'CONFIRMED'].includes(a.status))

  const openScheduleDialog = (appointment: any) => {
    setSelectedAppointment(appointment)
    setAssignedPsychologist(currentPsychologistId)
    setScheduleDialog(true)
    setError('')
  }

  const handleSchedule = async () => {
    if (!selectedDate || !selectedStartTime || !selectedEndTime || !assignedPsychologist) {
      setError('กรุณากรอกข้อมูลให้ครบถ้วน')
      return
    }

    setLoading(true)
    try {
      const res = await fetch(`/api/appointments/${selectedAppointment.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'SCHEDULE',
          appointmentDate: selectedDate.toISOString(),
          startTime: selectedStartTime.format('HH:mm'),
          endTime: selectedEndTime.format('HH:mm'),
          psychologistId: assignedPsychologist,
        }),
      })

      if (!res.ok) {
        const d = await res.json()
        setError(d.error || 'เกิดข้อผิดพลาด')
        return
      }

      const updated = await res.json()
      setLocalAppointments(prev => prev.map((a: any) => a.id === updated.appointment.id ? updated.appointment : a))
      setScheduleDialog(false)
    } catch {
      setError('เกิดข้อผิดพลาด กรุณาลองใหม่')
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = async (appointmentId: string) => {
    if (!confirm('ยืนยันการยกเลิกการนัดหมาย?')) return
    try {
      await fetch(`/api/appointments/${appointmentId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'CANCEL', cancelReason: 'ยกเลิกโดยนักจิตวิทยา' }),
      })
      setLocalAppointments(prev => prev.map((a: any) =>
        a.id === appointmentId ? { ...a, status: 'CANCELLED' } : a
      ))
    } catch (err) {
      console.error(err)
    }
  }

  const AppointmentTable = ({ data }: { data: any[] }) => (
    <TableContainer component={Paper} variant="outlined">
      <Table>
        <TableHead>
          <TableRow sx={{ bgcolor: 'grey.50' }}>
            <TableCell>นักศึกษา</TableCell>
            <TableCell>ปัญหา</TableCell>
            <TableCell>วันเวลานัดหมาย</TableCell>
            <TableCell>นักจิตวิทยา</TableCell>
            <TableCell>สถานะ</TableCell>
            <TableCell align="center">การดำเนินการ</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {data.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                ไม่มีข้อมูล
              </TableCell>
            </TableRow>
          ) : data.map((apt) => (
            <TableRow key={apt.id} hover>
              <TableCell>
                <Typography variant="body2" fontWeight={600}>
                  {apt.student?.fullNameTh || apt.student?.user?.displayName || '-'}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {apt.student?.studentCode}
                </Typography>
              </TableCell>
              <TableCell>
                <Typography variant="body2">{apt.problemCategory || '-'}</Typography>
                {apt.problemDetail && (
                  <Typography variant="caption" color="text.secondary" noWrap sx={{ maxWidth: 200, display: 'block' }}>
                    {apt.problemDetail}
                  </Typography>
                )}
              </TableCell>
              <TableCell>
                {apt.appointmentDate ? (
                  <Typography variant="body2">
                    {dayjs(apt.appointmentDate).format('D MMM BBBB')}<br />
                    <Typography component="span" variant="caption" color="text.secondary">
                      {apt.startTime} - {apt.endTime} น.
                    </Typography>
                  </Typography>
                ) : (
                  <Typography variant="body2" color="text.secondary">ยังไม่กำหนด</Typography>
                )}
              </TableCell>
              <TableCell>
                <Typography variant="body2">
                  {apt.psychologist?.fullName || 'ยังไม่ได้รับมอบหมาย'}
                </Typography>
              </TableCell>
              <TableCell>
                <Chip
                  label={statusLabels[apt.status] || apt.status}
                  color={statusColors[apt.status] || 'default'}
                  size="small"
                />
              </TableCell>
              <TableCell align="center">
                <Stack direction="row" spacing={1} justifyContent="center">
                  {apt.status === 'PENDING' && (
                    <Button
                      size="small"
                      variant="contained"
                      startIcon={<Schedule />}
                      onClick={() => openScheduleDialog(apt)}
                    >
                      นัดหมาย
                    </Button>
                  )}
                  {['SCHEDULED', 'CONFIRMED'].includes(apt.status) && (
                    <Button
                      size="small"
                      variant="outlined"
                      color="error"
                      startIcon={<Cancel />}
                      onClick={() => handleCancel(apt.id)}
                    >
                      ยกเลิก
                    </Button>
                  )}
                </Stack>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  )

  return (
    <Box>
      <Typography variant="h5" fontWeight={700} mb={3}>จัดการการนัดหมาย</Typography>

      <Stack direction="row" spacing={2} mb={2}>
        <Card sx={{ flex: 1, textAlign: 'center', py: 1 }}>
          <CardContent>
            <Typography variant="h4" fontWeight={700} color="warning.main">{pending.length}</Typography>
            <Typography variant="body2" color="text.secondary">รอดำเนินการ</Typography>
          </CardContent>
        </Card>
        <Card sx={{ flex: 1, textAlign: 'center', py: 1 }}>
          <CardContent>
            <Typography variant="h4" fontWeight={700} color="info.main">{scheduled.length}</Typography>
            <Typography variant="body2" color="text.secondary">นัดหมายแล้ว</Typography>
          </CardContent>
        </Card>
      </Stack>

      <Card>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tab} onChange={(_, v) => setTab(v)}>
            <Tab label={`รอดำเนินการ (${pending.length})`} />
            <Tab label={`นัดหมายแล้ว (${scheduled.length})`} />
          </Tabs>
        </Box>
        <CardContent>
          {tab === 0 && <AppointmentTable data={pending} />}
          {tab === 1 && <AppointmentTable data={scheduled} />}
        </CardContent>
      </Card>

      {/* Schedule Dialog */}
      <Dialog open={scheduleDialog} onClose={() => setScheduleDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          <Stack direction="row" alignItems="center" gap={1}>
            <Event color="primary" />
            <Typography fontWeight={700}>กำหนดวันเวลานัดหมาย</Typography>
          </Stack>
        </DialogTitle>
        <DialogContent>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

          {selectedAppointment && (
            <Box mb={3} p={2} bgcolor="grey.50" borderRadius={2}>
              <Typography variant="body2">
                <strong>นักศึกษา:</strong> {selectedAppointment.student?.fullNameTh || '-'} ({selectedAppointment.student?.studentCode})
              </Typography>
              <Typography variant="body2">
                <strong>ปัญหา:</strong> {selectedAppointment.problemCategory || '-'}
              </Typography>
            </Box>
          )}

          <Stack spacing={3} sx={{ mt: 1 }}>
            <DatePicker
              label="วันที่นัดหมาย"
              value={selectedDate}
              onChange={setSelectedDate}
              disablePast
              slotProps={{ textField: { fullWidth: true } }}
            />

            <Stack direction="row" spacing={2}>
              <TimePicker
                label="เวลาเริ่มต้น"
                value={selectedStartTime}
                onChange={setSelectedStartTime}
                ampm={false}
                slotProps={{ textField: { fullWidth: true } }}
              />
              <TimePicker
                label="เวลาสิ้นสุด"
                value={selectedEndTime}
                onChange={setSelectedEndTime}
                ampm={false}
                slotProps={{ textField: { fullWidth: true } }}
              />
            </Stack>

            <FormControl fullWidth>
              <InputLabel>นักจิตวิทยาผู้รับผิดชอบ</InputLabel>
              <Select
                value={assignedPsychologist}
                label="นักจิตวิทยาผู้รับผิดชอบ"
                onChange={(e) => setAssignedPsychologist(e.target.value)}
              >
                {psychologists.map((p: any) => (
                  <MenuItem key={p.id} value={p.id}>{p.fullName}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setScheduleDialog(false)} disabled={loading}>ยกเลิก</Button>
          <Button
            variant="contained"
            onClick={handleSchedule}
            disabled={loading || !selectedDate || !selectedStartTime || !selectedEndTime}
            startIcon={<CheckCircle />}
          >
            {loading ? 'กำลังบันทึก...' : 'ยืนยันการนัดหมาย'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
