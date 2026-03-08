'use client'

import { useEffect, useState } from 'react'
import {
  Box, Grid, Card, CardContent, Typography, Select, MenuItem,
  FormControl, InputLabel, Stack, Chip, CircularProgress
} from '@mui/material'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  PieChart, Pie, Cell, LineChart, Line, ResponsiveContainer
} from 'recharts'
import { BarChart as BarChartIcon } from '@mui/icons-material'

const LEVEL_COLORS = {
  NORMAL: '#9e9e9e',
  MILD: '#4caf50',
  MODERATE: '#ffc107',
  SEVERE: '#ff9800',
  VERY_SEVERE: '#f44336',
}

const LEVEL_LABELS = {
  NORMAL: 'ปกติ',
  MILD: 'เล็กน้อย',
  MODERATE: 'ปานกลาง',
  SEVERE: 'รุนแรง',
  VERY_SEVERE: 'รุนแรงมาก',
}

export default function AnalyticsDashboardPage() {
  const [stats, setStats] = useState<Record<string, unknown> | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/dashboard')
      .then((r) => r.json())
      .then((d) => { setStats(d); setLoading(false) })
  }, [])

  if (loading) return <Box display="flex" justifyContent="center" mt={4}><CircularProgress /></Box>
  if (!stats) return null

  const distribution = stats.levelDistribution as Record<string, Record<string, number>>

  const depressionData = Object.entries(distribution.depression).map(([k, v]) => ({
    name: LEVEL_LABELS[k as keyof typeof LEVEL_LABELS],
    value: v,
    color: LEVEL_COLORS[k as keyof typeof LEVEL_COLORS],
  }))

  const anxietyData = Object.entries(distribution.anxiety).map(([k, v]) => ({
    name: LEVEL_LABELS[k as keyof typeof LEVEL_LABELS],
    value: v,
    color: LEVEL_COLORS[k as keyof typeof LEVEL_COLORS],
  }))

  const stressData = Object.entries(distribution.stress).map(([k, v]) => ({
    name: LEVEL_LABELS[k as keyof typeof LEVEL_LABELS],
    value: v,
    color: LEVEL_COLORS[k as keyof typeof LEVEL_COLORS],
  }))

  const psychStats = stats.psychologistStats as Array<{ fullName: string; totalConsultations: number }>

  return (
    <Box>
      <Stack direction="row" alignItems="center" spacing={2} mb={3}>
        <BarChartIcon color="primary" sx={{ fontSize: 32 }} />
        <Box>
          <Typography variant="h4" fontWeight={700} color="primary.main">Dashboard & รายงาน</Typography>
          <Typography color="text.secondary">ภาพรวมสุขภาวะทางจิตนักศึกษา</Typography>
        </Box>
      </Stack>

      {/* Summary cards */}
      <Grid container spacing={2} mb={3}>
        {[
          { label: 'นักศึกษาที่ประเมินแล้ว', value: stats.totalStudents as number, color: 'primary.main' },
          { label: 'เคสเร่งด่วน', value: stats.urgentCount as number, color: 'error.main' },
        ].map((item) => (
          <Grid item xs={6} md={3} key={item.label}>
            <Card>
              <CardContent>
                <Typography variant="caption" color="text.secondary">{item.label}</Typography>
                <Typography variant="h4" fontWeight={700} color={item.color}>{item.value}</Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Charts */}
      <Grid container spacing={2} mb={3}>
        {[
          { title: 'ภาวะซึมเศร้า', data: depressionData },
          { title: 'ความวิตกกังวล', data: anxietyData },
          { title: 'ความเครียด', data: stressData },
        ].map((chart) => (
          <Grid item xs={12} md={4} key={chart.title}>
            <Card>
              <CardContent>
                <Typography variant="h6" fontWeight={600} mb={2}>{chart.title}</Typography>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={chart.data} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70}>
                      {chart.data.map((entry, i) => (
                        <Cell key={i} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v, n) => [v, n]} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Per psychologist */}
      <Grid container spacing={2}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={600} mb={2}>จำนวนครั้งที่ให้คำปรึกษาต่อนักจิตวิทยา</Typography>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={psychStats}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="fullName" tick={{ fontSize: 12 }} />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="totalConsultations" fill="#1a4f8a" name="จำนวนครั้ง" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={600} mb={2}>สถานะการนัดหมาย</Typography>
              {(stats.appointmentStats as Array<{ status: string; _count: { id: number } }>).map((s) => (
                <Box key={s.status} display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                  <Typography variant="body2">{s.status}</Typography>
                  <Chip label={s._count.id} size="small" />
                </Box>
              ))}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  )
}
