'use client'

import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import {
  Box, Card, CardContent, Typography, TextField, Button,
  FormControl, InputLabel, Select, MenuItem, Stack, Alert,
  CircularProgress, Divider
} from '@mui/material'
import { ArrowBack, Event } from '@mui/icons-material'
import Link from 'next/link'
import { PROBLEM_CATEGORIES } from '@/types'

export default function NewAppointmentPage() {
  const { data: session } = useSession()
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [problemCategory, setProblemCategory] = useState('')
  const [problemDetail, setProblemDetail] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ problemCategory, problemDetail }),
      })

      const data = await res.json()

      if (!res.ok) {
        if (res.status === 400 && data.requiresDass) {
          setError('คุณยังไม่ได้ทำแบบประเมิน DASS-21 กรุณาทำแบบประเมินก่อนทำการนัดหมาย')
        } else {
          setError(data.error || 'เกิดข้อผิดพลาด กรุณาลองใหม่')
        }
        return
      }

      setSuccess(true)
      setTimeout(() => router.push('/dashboard/student/appointments'), 2000)
    } catch {
      setError('เกิดข้อผิดพลาด กรุณาลองใหม่')
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <Card sx={{ maxWidth: 480, textAlign: 'center', p: 4 }}>
          <Typography variant="h5" color="success.main" fontWeight={700} gutterBottom>
            ส่งคำขอนัดหมายสำเร็จ ✓
          </Typography>
          <Typography color="text.secondary">
            ระบบได้รับคำขอของคุณแล้ว นักจิตวิทยาจะดำเนินการนัดหมายและแจ้งวันเวลาให้ทราบ
          </Typography>
        </Card>
      </Box>
    )
  }

  return (
    <Box>
      <Stack direction="row" alignItems="center" gap={1} mb={3}>
        <Button component={Link} href="/dashboard/student/appointments" startIcon={<ArrowBack />} variant="text">
          กลับ
        </Button>
        <Typography variant="h5" fontWeight={700}>
          นัดหมายขอรับคำปรึกษา
        </Typography>
      </Stack>

      <Card sx={{ maxWidth: 640 }}>
        <CardContent sx={{ p: 4 }}>
          <Stack direction="row" alignItems="center" gap={1} mb={3}>
            <Event color="primary" />
            <Typography variant="h6" fontWeight={600}>ข้อมูลการนัดหมาย</Typography>
          </Stack>

          <Alert severity="info" sx={{ mb: 3 }}>
            หลังจากส่งคำขอแล้ว นักจิตวิทยาจะพิจารณาและแจ้งวันเวลานัดหมายให้ทราบผ่านระบบแจ้งเตือน
          </Alert>

          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

          <form onSubmit={handleSubmit}>
            <Stack spacing={3}>
              <FormControl fullWidth required>
                <InputLabel>ประเภทปัญหาที่ต้องการปรึกษา</InputLabel>
                <Select
                  value={problemCategory}
                  label="ประเภทปัญหาที่ต้องการปรึกษา"
                  onChange={(e) => setProblemCategory(e.target.value)}
                >
                  {PROBLEM_CATEGORIES.map((cat) => (
                    <MenuItem key={cat} value={cat}>{cat}</MenuItem>
                  ))}
                </Select>
              </FormControl>

              <TextField
                fullWidth
                multiline
                rows={4}
                label="รายละเอียดปัญหาเพิ่มเติม (ถ้ามี)"
                value={problemDetail}
                onChange={(e) => setProblemDetail(e.target.value)}
                placeholder="อธิบายปัญหาที่ต้องการปรึกษาโดยละเอียด..."
              />

              <Divider />

              <Stack direction="row" spacing={2} justifyContent="flex-end">
                <Button
                  component={Link}
                  href="/dashboard/student/appointments"
                  variant="outlined"
                  disabled={loading}
                >
                  ยกเลิก
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  disabled={loading || !problemCategory}
                  startIcon={loading ? <CircularProgress size={16} color="inherit" /> : <Event />}
                >
                  {loading ? 'กำลังส่งคำขอ...' : 'ส่งคำขอนัดหมาย'}
                </Button>
              </Stack>
            </Stack>
          </form>
        </CardContent>
      </Card>
    </Box>
  )
}
