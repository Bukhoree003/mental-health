'use client'

import { useState } from 'react'
import {
  Box, Typography, Card, CardContent, Button, Stack, Chip,
  Dialog, DialogTitle, DialogContent, DialogActions,
  FormControl, InputLabel, Select, MenuItem, Switch, FormControlLabel, Alert
} from '@mui/material'
import { Add, Schedule } from '@mui/icons-material'
import { TimePicker } from '@mui/x-date-pickers'
import dayjs, { Dayjs } from 'dayjs'

const DAYS_TH = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์']

interface Props {
  schedules: any[]
  psychiatristId: string
}

export default function PsychiatristScheduleClient({ schedules: initial, psychiatristId }: Props) {
  const [schedules, setSchedules] = useState(initial)
  const [open, setOpen] = useState(false)
  const [dayOfWeek, setDayOfWeek] = useState<number>(1)
  const [startTime, setStartTime] = useState<Dayjs | null>(dayjs().hour(9).minute(0))
  const [endTime, setEndTime] = useState<Dayjs | null>(dayjs().hour(17).minute(0))
  const [isOpen, setIsOpen] = useState(true)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSave = async () => {
    if (!startTime || !endTime) { setError('กรุณากรอกเวลา'); return }
    setLoading(true)
    try {
      const res = await fetch('/api/schedules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'PSYCHIATRIST',
          psychiatristId,
          dayOfWeek,
          startTime: startTime.format('HH:mm'),
          endTime: endTime.format('HH:mm'),
          isOpen,
        }),
      })
      if (!res.ok) { const d = await res.json(); setError(d.error || 'เกิดข้อผิดพลาด'); return }
      const data = await res.json()
      setSchedules(prev => [...prev, data.schedule])
      setOpen(false)
    } catch { setError('เกิดข้อผิดพลาด') }
    finally { setLoading(false) }
  }

  const toggleSchedule = async (id: string, current: boolean) => {
    await fetch(`/api/schedules/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isOpen: !current }),
    })
    setSchedules(prev => prev.map(s => s.id === id ? { ...s, isOpen: !current } : s))
  }

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h5" fontWeight={700}>ตารางเวลาทำงาน</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => { setOpen(true); setError('') }}>
          เพิ่มตารางเวลา
        </Button>
      </Stack>

      <Card>
        <CardContent>
          {schedules.length === 0 ? (
            <Box textAlign="center" py={4}>
              <Schedule sx={{ fontSize: 60, color: 'text.disabled', mb: 1 }} />
              <Typography color="text.secondary">ยังไม่มีตารางเวลา</Typography>
            </Box>
          ) : (
            <Stack spacing={1}>
              {schedules.map((s) => (
                <Box key={s.id} p={2} border="1px solid" borderColor="divider" borderRadius={2} display="flex" justifyContent="space-between" alignItems="center">
                  <Box>
                    <Typography fontWeight={600}>
                      {s.dayOfWeek !== null ? DAYS_TH[s.dayOfWeek] : 'วันเฉพาะ'} •{' '}
                      {s.startTime} - {s.endTime} น.
                    </Typography>
                  </Box>
                  <Stack direction="row" alignItems="center" gap={1}>
                    <Chip label={s.isOpen ? 'เปิด' : 'ปิด'} color={s.isOpen ? 'success' : 'error'} size="small" />
                    <Switch checked={s.isOpen} onChange={() => toggleSchedule(s.id, s.isOpen)} size="small" />
                  </Stack>
                </Box>
              ))}
            </Stack>
          )}
        </CardContent>
      </Card>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>เพิ่มตารางเวลาทำงาน</DialogTitle>
        <DialogContent>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          <Stack spacing={3} sx={{ mt: 1 }}>
            <FormControl fullWidth>
              <InputLabel>วันทำงาน</InputLabel>
              <Select value={dayOfWeek} label="วันทำงาน" onChange={(e) => setDayOfWeek(Number(e.target.value))}>
                {DAYS_TH.map((d, i) => <MenuItem key={i} value={i}>{d}</MenuItem>)}
              </Select>
            </FormControl>
            <Stack direction="row" spacing={2}>
              <TimePicker label="เวลาเริ่ม" value={startTime} onChange={setStartTime} ampm={false} slotProps={{ textField: { fullWidth: true } }} />
              <TimePicker label="เวลาสิ้นสุด" value={endTime} onChange={setEndTime} ampm={false} slotProps={{ textField: { fullWidth: true } }} />
            </Stack>
            <FormControlLabel control={<Switch checked={isOpen} onChange={(e) => setIsOpen(e.target.checked)} />} label="เปิดรับนัดหมาย" />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setOpen(false)}>ยกเลิก</Button>
          <Button variant="contained" onClick={handleSave} disabled={loading}>{loading ? 'กำลังบันทึก...' : 'บันทึก'}</Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
