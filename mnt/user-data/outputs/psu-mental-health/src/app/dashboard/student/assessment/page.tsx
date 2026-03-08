'use client'

import { useState, useEffect } from 'react'
import {
  Box, Typography, Button, Card, CardContent, Grid, Chip, Stack,
  Alert, LinearProgress, Divider, Table, TableBody, TableCell,
  TableHead, TableRow, Paper
} from '@mui/material'
import { Assessment, OpenInNew, TrendingUp } from '@mui/icons-material'
import { getDassLevel, DASS_LEVELS } from '@/types'
import { SeverityLevel } from '@prisma/client'
import dayjs from 'dayjs'
import 'dayjs/locale/th'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts'

dayjs.locale('th')

const levelColors: Record<SeverityLevel, { color: string; bg: string; label: string }> = {
  NORMAL: { color: '#757575', bg: '#f5f5f5', label: 'ปกติ' },
  MILD: { color: '#2e7d32', bg: '#e8f5e9', label: 'เล็กน้อย' },
  MODERATE: { color: '#f9a825', bg: '#fffde7', label: 'ปานกลาง' },
  SEVERE: { color: '#e65100', bg: '#fff3e0', label: 'รุนแรง' },
  VERY_SEVERE: { color: '#c62828', bg: '#ffebee', label: 'รุนแรงมาก' },
}

interface DassResult {
  id: string
  assessmentDate: string
  depressionScore: number
  anxietyScore: number
  stressScore: number
  depressionLevel: SeverityLevel
  anxietyLevel: SeverityLevel
  stressLevel: SeverityLevel
}

export default function StudentAssessmentPage() {
  const [results, setResults] = useState<DassResult[]>([])
  const [loading, setLoading] = useState(true)
  const dassUrl = process.env.NEXT_PUBLIC_DASS_ASSESSMENT_URL || '#'

  useEffect(() => {
    // Get student code from session somehow - for demo we use profile
    fetch('/api/profile')
      .then((r) => r.json())
      .then((profile) => {
        if (profile.studentCode) {
          return fetch(`/api/students/${profile.studentCode}/dass`)
        }
      })
      .then((r) => r?.json())
      .then((d) => { if (d) setResults(d); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const latest = results[0]

  const chartData = [...results].reverse().map((r) => ({
    date: dayjs(r.assessmentDate).format('D MMM'),
    ซึมเศร้า: r.depressionScore,
    วิตกกังวล: r.anxietyScore,
    เครียด: r.stressScore,
  }))

  return (
    <Box>
      <Stack direction="row" alignItems="center" justifyContent="space-between" mb={3}>
        <Box>
          <Typography variant="h4" fontWeight={700} color="primary.main">ผลการประเมิน DASS-21</Typography>
          <Typography color="text.secondary">ติดตามสุขภาวะทางจิตของคุณ</Typography>
        </Box>
        <Button
          variant="contained"
          component="a"
          href={dassUrl}
          target="_blank"
          startIcon={<Assessment />}
          endIcon={<OpenInNew />}
        >
          ทำแบบประเมิน
        </Button>
      </Stack>

      {!loading && results.length === 0 && (
        <Alert severity="info" sx={{ mb: 3 }}>
          คุณยังไม่มีผลการประเมิน กรุณากดปุ่ม "ทำแบบประเมิน" เพื่อทำแบบประเมิน DASS-21
        </Alert>
      )}

      {latest && (
        <>
          <Typography variant="h6" fontWeight={600} mb={2}>
            ผลล่าสุด — {dayjs(latest.assessmentDate).format('D MMMM BBBB')}
          </Typography>
          <Grid container spacing={2} mb={3}>
            {[
              { label: 'ภาวะซึมเศร้า', score: latest.depressionScore, level: latest.depressionLevel, max: 21 },
              { label: 'ความวิตกกังวล', score: latest.anxietyScore, level: latest.anxietyLevel, max: 21 },
              { label: 'ความเครียด', score: latest.stressScore, level: latest.stressLevel, max: 21 },
            ].map((dim) => {
              const info = levelColors[dim.level]
              return (
                <Grid item xs={12} md={4} key={dim.label}>
                  <Card sx={{ borderLeft: `4px solid ${info.color}` }}>
                    <CardContent>
                      <Typography variant="body2" color="text.secondary">{dim.label}</Typography>
                      <Box display="flex" alignItems="baseline" gap={1} mt={0.5}>
                        <Typography variant="h3" fontWeight={700} color={info.color}>
                          {dim.score}
                        </Typography>
                        <Chip label={info.label} size="small" sx={{ bgcolor: info.bg, color: info.color, fontWeight: 600 }} />
                      </Box>
                      <LinearProgress
                        variant="determinate"
                        value={(dim.score / dim.max) * 100}
                        sx={{ mt: 1.5, height: 8, borderRadius: 4, bgcolor: 'grey.200', '& .MuiLinearProgress-bar': { bgcolor: info.color } }}
                      />
                    </CardContent>
                  </Card>
                </Grid>
              )
            })}
          </Grid>
        </>
      )}

      {results.length > 1 && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" fontWeight={600} mb={2} display="flex" alignItems="center" gap={1}>
              <TrendingUp /> แนวโน้มคะแนน
            </Typography>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="ซึมเศร้า" stroke="#1a4f8a" strokeWidth={2} />
                <Line type="monotone" dataKey="วิตกกังวล" stroke="#f5a623" strokeWidth={2} />
                <Line type="monotone" dataKey="เครียด" stroke="#c62828" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {results.length > 0 && (
        <Card>
          <CardContent>
            <Typography variant="h6" fontWeight={600} mb={2}>ประวัติการประเมินทั้งหมด</Typography>
            <Paper>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>วันที่</TableCell>
                    <TableCell>ซึมเศร้า</TableCell>
                    <TableCell>วิตกกังวล</TableCell>
                    <TableCell>เครียด</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {results.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell>{dayjs(r.assessmentDate).format('D MMM BBBB')}</TableCell>
                      {(['depression', 'anxiety', 'stress'] as const).map((dim) => {
                        const score = r[`${dim}Score` as keyof DassResult] as number
                        const level = r[`${dim}Level` as keyof DassResult] as SeverityLevel
                        const info = levelColors[level]
                        return (
                          <TableCell key={dim}>
                            <Stack direction="row" spacing={1} alignItems="center">
                              <Typography fontWeight={600} color={info.color}>{score}</Typography>
                              <Chip label={info.label} size="small" sx={{ bgcolor: info.bg, color: info.color, fontSize: '0.65rem' }} />
                            </Stack>
                          </TableCell>
                        )
                      })}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Paper>
          </CardContent>
        </Card>
      )}
    </Box>
  )
}
