'use client'

import {
  Box, Grid, Card, CardContent, Typography, Button, Chip,
  Stack, Alert, Divider, LinearProgress
} from '@mui/material'
import {
  Assessment, Event, Article, Notifications, OpenInNew,
  TrendingUp, CheckCircle, Warning, Info
} from '@mui/icons-material'
import { Student, DassResult, SeverityLevel } from '@prisma/client'
import Link from 'next/link'
import { DASS_LEVELS, getDassLevel } from '@/types'
import dayjs from 'dayjs'
import 'dayjs/locale/th'

dayjs.locale('th')

interface Props {
  student: Student | null
  latestDass: DassResult | null
  unreadNotifications: number
  pendingAppointments: number
  dassAssessmentUrl: string
}

const levelColors = {
  NORMAL: { color: '#757575', bg: '#f5f5f5', label: 'ปกติ' },
  MILD: { color: '#2e7d32', bg: '#e8f5e9', label: 'เล็กน้อย' },
  MODERATE: { color: '#f9a825', bg: '#fffde7', label: 'ปานกลาง' },
  SEVERE: { color: '#e65100', bg: '#fff3e0', label: 'รุนแรง' },
  VERY_SEVERE: { color: '#c62828', bg: '#ffebee', label: 'รุนแรงมาก' },
}

function DassScoreCard({
  label, score, dimension
}: {
  label: string
  score: number
  dimension: 'depression' | 'anxiety' | 'stress'
}) {
  const level = getDassLevel(dimension, score)
  const levelInfo = levelColors[level]
  const maxScore = dimension === 'depression' ? 21 : dimension === 'anxiety' ? 21 : 21
  const progress = Math.min((score / maxScore) * 100, 100)

  return (
    <Card sx={{ borderLeft: `4px solid ${levelInfo.color}` }}>
      <CardContent>
        <Typography variant="body2" color="text.secondary" gutterBottom>
          {label}
        </Typography>
        <Box display="flex" alignItems="baseline" gap={1}>
          <Typography variant="h4" fontWeight={700} color={levelInfo.color}>
            {score}
          </Typography>
          <Chip
            label={levelInfo.label}
            size="small"
            sx={{ bgcolor: levelInfo.bg, color: levelInfo.color, fontWeight: 600 }}
          />
        </Box>
        <LinearProgress
          variant="determinate"
          value={progress}
          sx={{
            mt: 1, height: 6, borderRadius: 3,
            bgcolor: 'grey.200',
            '& .MuiLinearProgress-bar': { bgcolor: levelInfo.color }
          }}
        />
      </CardContent>
    </Card>
  )
}

export default function StudentDashboard({ student, latestDass, unreadNotifications, pendingAppointments, dassAssessmentUrl }: Props) {
  const hasDass = !!latestDass

  return (
    <Box>
      {/* Welcome */}
      <Box mb={3}>
        <Typography variant="h4" fontWeight={700} color="primary.main">
          สวัสดี, {student?.fullNameTh || 'นักศึกษา'} 👋
        </Typography>
        <Typography color="text.secondary">
          {student?.studentCode} • {student?.faculty} • ชั้นปีที่ {student?.year || '-'}
        </Typography>
      </Box>

      {/* Alerts */}
      {!hasDass && (
        <Alert
          severity="info"
          icon={<Info />}
          sx={{ mb: 2 }}
          action={
            <Button
              component="a" href={dassAssessmentUrl} target="_blank"
              endIcon={<OpenInNew />} size="small" variant="contained"
            >
              ทำแบบประเมิน
            </Button>
          }
        >
          คุณยังไม่ได้ทำแบบประเมิน DASS-21 กรุณาทำแบบประเมินเพื่อใช้ในการขอรับคำปรึกษา
        </Alert>
      )}

      {/* Stats */}
      <Grid container spacing={2} mb={3}>
        <Grid item xs={12} sm={6} md={3}>
          <Card
            sx={{ cursor: 'pointer', '&:hover': { boxShadow: 4 } }}
            component={Link} href="/dashboard/student/assessment"
          >
            <CardContent>
              <Stack direction="row" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography variant="caption" color="text.secondary">ผลการประเมินล่าสุด</Typography>
                  <Typography variant="h6" fontWeight={700}>
                    {hasDass ? dayjs(latestDass!.assessmentDate).format('D MMM BB') : 'ยังไม่มี'}
                  </Typography>
                </Box>
                <Assessment color="primary" sx={{ fontSize: 40, opacity: 0.7 }} />
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card
            sx={{ cursor: 'pointer', '&:hover': { boxShadow: 4 } }}
            component={Link} href="/dashboard/student/appointments"
          >
            <CardContent>
              <Stack direction="row" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography variant="caption" color="text.secondary">การนัดหมายที่รอดำเนินการ</Typography>
                  <Typography variant="h6" fontWeight={700}>{pendingAppointments} รายการ</Typography>
                </Box>
                <Event color={pendingAppointments > 0 ? 'warning' : 'action'} sx={{ fontSize: 40, opacity: 0.7 }} />
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card
            sx={{ cursor: 'pointer', '&:hover': { boxShadow: 4 } }}
            component={Link} href="/dashboard/student/notifications"
          >
            <CardContent>
              <Stack direction="row" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography variant="caption" color="text.secondary">การแจ้งเตือนที่ยังไม่ได้อ่าน</Typography>
                  <Typography variant="h6" fontWeight={700}>{unreadNotifications} รายการ</Typography>
                </Box>
                <Notifications color={unreadNotifications > 0 ? 'error' : 'action'} sx={{ fontSize: 40, opacity: 0.7 }} />
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card
            sx={{ cursor: 'pointer', '&:hover': { boxShadow: 4 } }}
            component={Link} href="/dashboard/student/articles"
          >
            <CardContent>
              <Stack direction="row" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography variant="caption" color="text.secondary">บทความดูแลตัวเอง</Typography>
                  <Typography variant="h6" fontWeight={700}>อ่านเพิ่มเติม</Typography>
                </Box>
                <Article color="success" sx={{ fontSize: 40, opacity: 0.7 }} />
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* DASS Scores */}
      {hasDass && (
        <Box mb={3}>
          <Typography variant="h6" fontWeight={600} mb={2}>
            ผลการประเมิน DASS-21 ล่าสุด ({dayjs(latestDass!.assessmentDate).format('D MMMM BBBB')})
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} md={4}>
              <DassScoreCard label="ภาวะซึมเศร้า" score={latestDass!.depressionScore} dimension="depression" />
            </Grid>
            <Grid item xs={12} md={4}>
              <DassScoreCard label="ความวิตกกังวล" score={latestDass!.anxietyScore} dimension="anxiety" />
            </Grid>
            <Grid item xs={12} md={4}>
              <DassScoreCard label="ความเครียด" score={latestDass!.stressScore} dimension="stress" />
            </Grid>
          </Grid>
        </Box>
      )}

      {/* Quick actions */}
      <Card>
        <CardContent>
          <Typography variant="h6" fontWeight={600} mb={2}>การดำเนินการด่วน</Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <Button
              variant="contained"
              component="a"
              href={dassAssessmentUrl}
              target="_blank"
              startIcon={<Assessment />}
              endIcon={<OpenInNew />}
            >
              ทำแบบประเมิน DASS-21
            </Button>
            <Button
              variant="outlined"
              component={Link}
              href="/dashboard/student/appointments/new"
              startIcon={<Event />}
              disabled={!hasDass}
            >
              นัดหมายขอรับคำปรึกษา
            </Button>
            <Button
              variant="text"
              component={Link}
              href="/dashboard/student/articles"
              startIcon={<Article />}
            >
              อ่านบทความดูแลสุขภาพจิต
            </Button>
          </Stack>
          {!hasDass && (
            <Typography variant="caption" color="text.secondary" mt={1} display="block">
              * ต้องทำแบบประเมิน DASS-21 ก่อนจึงจะสามารถนัดหมายได้
            </Typography>
          )}
        </CardContent>
      </Card>
    </Box>
  )
}
