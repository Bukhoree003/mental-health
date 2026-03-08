'use client'

import { useState, useRef } from 'react'
import {
  Box, Typography, Card, CardContent, Grid, TextField, Select,
  MenuItem, FormControl, InputLabel, Button, Stack, Divider,
  Alert, Autocomplete, CircularProgress
} from '@mui/material'
import { Save, Draw, Clear } from '@mui/icons-material'
import SignatureCanvas from 'react-signature-canvas'
import { SERVICE_TYPES } from '@/types'
import dayjs from 'dayjs'

interface StudentOption {
  id: string
  studentCode: string
  fullNameTh?: string
  faculty?: string
  year?: number
}

export default function NewConsultationPage() {
  const [studentQuery, setStudentQuery] = useState('')
  const [studentOptions, setStudentOptions] = useState<StudentOption[]>([])
  const [selectedStudent, setSelectedStudent] = useState<StudentOption | null>(null)
  const [caseFileId, setCaseFileId] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const sigCanvas = useRef<SignatureCanvas>(null)

  const [form, setForm] = useState({
    consultDate: dayjs().format('YYYY-MM-DD'),
    startTime: '',
    endTime: '',
    serviceType: '',
    chiefComplaint: '',
    generalAppearance: '',
    behaviorDuringSession: '',
    sessionSummary: '',
    treatmentPlan: '',
  })

  const handleStudentSearch = async (q: string) => {
    setStudentQuery(q)
    if (q.length < 2) { setStudentOptions([]); return }
    const res = await fetch(`/api/students?q=${encodeURIComponent(q)}`)
    setStudentOptions(await res.json())
  }

  const handleStudentSelect = async (option: StudentOption | null) => {
    setSelectedStudent(option)
    if (!option) { setCaseFileId(''); return }

    // Get or create case file
    const res = await fetch(`/api/case-files?studentId=${option.id}`)
    const data = await res.json()
    if (data.id) {
      setCaseFileId(data.id)
    } else {
      const created = await fetch('/api/case-files', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studentId: option.id }),
      })
      const cf = await created.json()
      setCaseFileId(cf.id)
    }
  }

  const handleSubmit = async () => {
    if (!selectedStudent || !caseFileId) return
    setLoading(true)
    try {
      const signatureData = sigCanvas.current?.isEmpty()
        ? undefined
        : sigCanvas.current?.toDataURL()

      const res = await fetch('/api/consultations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          studentId: selectedStudent.id,
          caseFileId,
          signatureData,
        }),
      })

      if (res.ok) setSuccess(true)
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <Alert severity="success" sx={{ m: 2 }}>
        บันทึกการให้คำปรึกษาเรียบร้อยแล้ว
        <Button onClick={() => setSuccess(false)} sx={{ ml: 2 }}>บันทึกรายการใหม่</Button>
      </Alert>
    )
  }

  return (
    <Box>
      <Typography variant="h4" fontWeight={700} color="primary.main" mb={1}>บันทึกการให้คำปรึกษา</Typography>
      <Typography color="text.secondary" mb={3}>กรอกข้อมูลการให้คำปรึกษานักศึกษา</Typography>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" fontWeight={600} mb={2} color="primary.main">ข้อมูลนักศึกษา</Typography>
          <Autocomplete
            options={studentOptions}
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
            onInputChange={(_, v) => handleStudentSearch(v)}
            onChange={(_, v) => handleStudentSelect(v)}
            renderInput={(params) => (
              <TextField {...params} label="ค้นหานักศึกษา (รหัส/ชื่อ)" sx={{ maxWidth: 500 }} />
            )}
            noOptionsText="ไม่พบนักศึกษา"
          />

          {selectedStudent && (
            <Grid container spacing={2} mt={1}>
              {[
                { label: 'รหัสนักศึกษา', value: selectedStudent.studentCode },
                { label: 'ชื่อ-สกุล', value: selectedStudent.fullNameTh },
                { label: 'คณะ', value: selectedStudent.faculty },
                { label: 'ชั้นปี', value: selectedStudent.year },
              ].map((f) => (
                <Grid item xs={12} sm={6} md={3} key={f.label}>
                  <TextField
                    fullWidth label={f.label} value={f.value || ''} disabled size="small"
                    sx={{ '& .Mui-disabled': { bgcolor: 'grey.50' } }}
                  />
                </Grid>
              ))}
            </Grid>
          )}
        </CardContent>
      </Card>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" fontWeight={600} mb={2} color="primary.main">ข้อมูลการให้คำปรึกษา</Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth label="วันที่ให้คำปรึกษา" type="date"
                value={form.consultDate}
                onChange={(e) => setForm({ ...form, consultDate: e.target.value })}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth label="เวลาเริ่มต้น" type="time"
                value={form.startTime}
                onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth label="เวลาสิ้นสุด" type="time"
                value={form.endTime}
                onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>รูปแบบการให้บริการ</InputLabel>
                <Select
                  value={form.serviceType}
                  label="รูปแบบการให้บริการ"
                  onChange={(e) => setForm({ ...form, serviceType: e.target.value })}
                >
                  {SERVICE_TYPES.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" fontWeight={600} mb={2} color="primary.main">บันทึกการให้คำปรึกษา</Typography>
          <Stack spacing={2.5}>
            {[
              { key: 'chiefComplaint', label: 'อาการสำคัญ / ปัญหาที่นำมา' },
              { key: 'generalAppearance', label: 'ลักษณะทั่วไป (ทางกาย)' },
              { key: 'behaviorDuringSession', label: 'พฤติกรรมและสถานการณ์ระหว่างการให้คำปรึกษา' },
              { key: 'sessionSummary', label: 'สรุปการให้คำปรึกษา' },
              { key: 'treatmentPlan', label: 'แผนการบำบัด / แผนการให้คำปรึกษาในครั้งต่อไป' },
            ].map((field) => (
              <TextField
                key={field.key}
                fullWidth
                multiline
                rows={3}
                label={field.label}
                value={(form as Record<string, string>)[field.key]}
                onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
              />
            ))}
          </Stack>
        </CardContent>
      </Card>

      {/* Digital Signature */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" fontWeight={600} mb={2} color="primary.main">ลายเซ็นดิจิทัล</Typography>
          <Typography variant="body2" color="text.secondary" mb={1}>
            ลงนามเพื่อรับรองบันทึกการให้คำปรึกษา
          </Typography>
          <Box
            sx={{
              border: '2px dashed',
              borderColor: 'divider',
              borderRadius: 2,
              display: 'inline-block',
              bgcolor: 'grey.50',
            }}
          >
            <SignatureCanvas
              ref={sigCanvas}
              canvasProps={{ width: 400, height: 150 }}
            />
          </Box>
          <Box mt={1}>
            <Button
              startIcon={<Clear />}
              onClick={() => sigCanvas.current?.clear()}
              size="small"
              variant="outlined"
            >
              ล้างลายเซ็น
            </Button>
          </Box>
        </CardContent>
      </Card>

      <Stack direction="row" justifyContent="flex-end" spacing={2}>
        <Button variant="outlined" href="/dashboard/psychologist/consultations">ยกเลิก</Button>
        <Button
          variant="contained"
          startIcon={loading ? <CircularProgress size={18} color="inherit" /> : <Save />}
          onClick={handleSubmit}
          disabled={loading || !selectedStudent || !form.consultDate}
          size="large"
        >
          บันทึกการให้คำปรึกษา
        </Button>
      </Stack>
    </Box>
  )
}
