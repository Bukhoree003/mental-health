'use client'

import { useState, useEffect } from 'react'
import {
  Box, Typography, Card, CardContent, Grid, Stack, Switch,
  Button, TextField, Dialog, DialogTitle, DialogContent, DialogActions,
  Table, TableBody, TableCell, TableHead, TableRow, Chip, IconButton
} from '@mui/material'
import { Add, Delete, Schedule } from '@mui/icons-material'

const DAY_NAMES = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์']

interface ScheduleItem {
  id: string
  dayOfWeek?: number
  specificDate?: string
  startTime: string
  endTime: string
  isOpen: boolean
}

export default function SchedulePage() {
  const [schedules, setSchedules] = useState<ScheduleItem[]>([])
  const [dialog, setDialog] = useState(false)
  const [form, setForm] = useState({ dayOfWeek: '', specificDate: '', startTime: '09:00', endTime: '17:00', isOpen: true })

  useEffect(() => {
    fetch('/api/psychologists/schedule')
      .then((r) => r.json())
      .then(setSchedules)
  }, [])

  const handleAdd = async () => {
    const res = await fetch('/api/psychologists/schedule', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        dayOfWeek: form.dayOfWeek !== '' ? Number(form.dayOfWeek) : undefined,
        specificDate: form.specificDate || undefined,
        startTime: form.startTime,
        endTime: form.endTime,
        isOpen: form.isOpen,
      }),
    })
    const data = await res.json()
    setSchedules([data, ...schedules])
    setDialog(false)
  }

  const handleToggle = async (s: ScheduleItem) => {
    // Toggle via PATCH
    await fetch(`/api/psychologists/schedule/${s.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isOpen: !s.isOpen }),
    })
    setSchedules(schedules.map((x) => x.id === s.id ? { ...x, isOpen: !x.isOpen } : x))
  }

  return (
    <Box>
      <Stack direction="row" alignItems="center" justifyContent="space-between" mb={3}>
        <Box>
          <Typography variant="h4" fontWeight={700} color="primary.main">ตารางเวลาทำงาน</Typography>
          <Typography color="text.secondary">จัดการวันและเวลาที่คุณพร้อมให้บริการ</Typography>
        </Box>
        <Button variant="contained" startIcon={<Add />} onClick={() => setDialog(true)}>
          เพิ่มตารางเวลา
        </Button>
      </Stack>

      <Card>
        <CardContent>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell fontWeight={700}>วัน/วันที่</TableCell>
                <TableCell>เวลา</TableCell>
                <TableCell>สถานะ</TableCell>
                <TableCell>เปิด/ปิด</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {schedules.map((s) => (
                <TableRow key={s.id}>
                  <TableCell>
                    {s.dayOfWeek !== undefined && s.dayOfWeek !== null
                      ? `ทุกวัน${DAY_NAMES[s.dayOfWeek]}`
                      : s.specificDate
                      ? new Date(s.specificDate).toLocaleDateString('th-TH')
                      : '-'}
                  </TableCell>
                  <TableCell>{s.startTime} - {s.endTime} น.</TableCell>
                  <TableCell>
                    <Chip
                      label={s.isOpen ? 'เปิดทำการ' : 'ปิดทำการ'}
                      color={s.isOpen ? 'success' : 'default'}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Switch checked={s.isOpen} onChange={() => handleToggle(s)} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={dialog} onClose={() => setDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>เพิ่มตารางเวลาทำงาน</DialogTitle>
        <DialogContent>
          <Stack spacing={2} mt={1}>
            <TextField
              select fullWidth label="วันประจำสัปดาห์"
              value={form.dayOfWeek}
              onChange={(e) => setForm({ ...form, dayOfWeek: e.target.value, specificDate: '' })}
              SelectProps={{ native: true }}
            >
              <option value="">-- เลือกวัน --</option>
              {DAY_NAMES.map((d, i) => <option key={i} value={i}>{d}</option>)}
            </TextField>
            <Typography variant="body2" textAlign="center" color="text.secondary">หรือ</Typography>
            <TextField
              fullWidth label="วันที่เฉพาะเจาะจง" type="date"
              value={form.specificDate}
              onChange={(e) => setForm({ ...form, specificDate: e.target.value, dayOfWeek: '' })}
              InputLabelProps={{ shrink: true }}
            />
            <Stack direction="row" spacing={2}>
              <TextField fullWidth label="เวลาเริ่มต้น" type="time" value={form.startTime}
                onChange={(e) => setForm({ ...form, startTime: e.target.value })} InputLabelProps={{ shrink: true }} />
              <TextField fullWidth label="เวลาสิ้นสุด" type="time" value={form.endTime}
                onChange={(e) => setForm({ ...form, endTime: e.target.value })} InputLabelProps={{ shrink: true }} />
            </Stack>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialog(false)}>ยกเลิก</Button>
          <Button variant="contained" onClick={handleAdd}>บันทึก</Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
