'use client'

import { Box, Grid, Card, CardContent, Typography, Button, Stack, Chip, Alert } from '@mui/material'
import { Warning, Event, Assessment, People, Notifications, BarChart, ArrowForward } from '@mui/icons-material'
import Link from 'next/link'

interface Props {
  psychologistId: string
  displayName: string
  urgentCaseCount: number
  todayAppointments: number
  pendingAppointments: number
  unreadNotifications: number
  totalConsultations: number
}

export default function PsychologistDashboard({
  displayName, urgentCaseCount, todayAppointments,
  pendingAppointments, unreadNotifications, totalConsultations
}: Props) {
  return (
    <Box>
      <Box mb={3}>
        <Typography variant="h4" fontWeight={700} color="primary.main">
          สวัสดี, {displayName} 👋
        </Typography>
        <Typography color="text.secondary">นักจิตวิทยา | ภาพรวมระบบ</Typography>
      </Box>

      {urgentCaseCount > 0 && (
        <Alert
          severity="error"
          icon={<Warning />}
          sx={{ mb: 2 }}
          action={
            <Button component={Link} href="/dashboard/psychologist/alerts" size="small" variant="contained" color="error">
              ดูเคสเร่งด่วน
            </Button>
          }
        >
          มีเคสเร่งด่วนจำนวน <strong>{urgentCaseCount}</strong> ราย ที่ต้องดำเนินการ
        </Alert>
      )}

      <Grid container spacing={2} mb={3}>
        {[
          { label: 'เคสเร่งด่วน', value: urgentCaseCount, icon: <Warning />, color: 'error.main', href: '/dashboard/psychologist/alerts' },
          { label: 'นัดหมายวันนี้', value: todayAppointments, icon: <Event />, color: 'primary.main', href: '/dashboard/psychologist/appointments' },
          { label: 'รอดำเนินการ', value: pendingAppointments, icon: <Assessment />, color: 'warning.main', href: '/dashboard/psychologist/appointments' },
          { label: 'แจ้งเตือนใหม่', value: unreadNotifications, icon: <Notifications />, color: 'info.main', href: '/dashboard/psychologist/notifications' },
          { label: 'ครั้งให้คำปรึกษา', value: totalConsultations, icon: <People />, color: 'success.main', href: '/dashboard/psychologist/consultations' },
        ].map((item) => (
          <Grid item xs={6} md={2.4} key={item.label}>
            <Card
              sx={{ cursor: 'pointer', '&:hover': { boxShadow: 4 }, textDecoration: 'none' }}
              component={Link} href={item.href}
            >
              <CardContent sx={{ textAlign: 'center' }}>
                <Box sx={{ color: item.color, mb: 1 }}>{item.icon}</Box>
                <Typography variant="h4" fontWeight={700} color={item.color}>
                  {item.value}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {item.label}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={2}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={600} mb={2}>การดำเนินการด่วน</Typography>
              <Stack spacing={1.5}>
                {[
                  { label: 'ดูเคสเร่งด่วน', href: '/dashboard/psychologist/alerts', icon: <Warning color="error" />, desc: 'นักศึกษาที่มีคะแนนระดับรุนแรง' },
                  { label: 'จัดการการนัดหมาย', href: '/dashboard/psychologist/appointments', icon: <Event color="primary" />, desc: 'ยืนยัน/เปลี่ยนแปลงการนัดหมาย' },
                  { label: 'บันทึกการให้คำปรึกษา', href: '/dashboard/psychologist/consultations/new', icon: <Assessment color="success" />, desc: 'บันทึกข้อมูลหลังให้คำปรึกษา' },
                  { label: 'Dashboard & รายงาน', href: '/dashboard/psychologist/dashboard', icon: <BarChart color="info" />, desc: 'ดูรายงานภาพรวม' },
                ].map((action) => (
                  <Button
                    key={action.href}
                    component={Link}
                    href={action.href}
                    variant="outlined"
                    fullWidth
                    startIcon={action.icon}
                    endIcon={<ArrowForward />}
                    sx={{ justifyContent: 'flex-start', textAlign: 'left' }}
                  >
                    <Box flex={1}>
                      <Typography variant="body2" fontWeight={600}>{action.label}</Typography>
                      <Typography variant="caption" color="text.secondary">{action.desc}</Typography>
                    </Box>
                  </Button>
                ))}
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={600} mb={2}>เกณฑ์คะแนน DASS-21</Typography>
              {[
                { label: 'ปกติ', color: '#757575', bg: '#f5f5f5', note: 'D:0-4 | A:0-3 | S:0-7' },
                { label: 'เล็กน้อย', color: '#2e7d32', bg: '#e8f5e9', note: 'D:5-6 | A:4-5 | S:8-9' },
                { label: 'ปานกลาง', color: '#f9a825', bg: '#fffde7', note: 'D:7-10 | A:6-7 | S:10-12' },
                { label: 'รุนแรง ⚠️', color: '#e65100', bg: '#fff3e0', note: 'D:11-13 | A:8-9 | S:13-16' },
                { label: 'รุนแรงมาก 🚨', color: '#c62828', bg: '#ffebee', note: 'D:14+ | A:10+ | S:17+' },
              ].map((level) => (
                <Box key={level.label} display="flex" alignItems="center" justifyContent="space-between" mb={1}>
                  <Chip label={level.label} size="small" sx={{ bgcolor: level.bg, color: level.color, fontWeight: 600, minWidth: 110 }} />
                  <Typography variant="caption" color="text.secondary">{level.note}</Typography>
                </Box>
              ))}
              <Typography variant="caption" color="text.secondary" mt={1} display="block">
                D = ซึมเศร้า | A = วิตกกังวล | S = เครียด
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  )
}
