'use client'

import { useState, useEffect } from 'react'
import { Box, Typography, Card, CardContent, Stack, Chip, Button, CircularProgress } from '@mui/material'
import { Notifications, Event, Warning } from '@mui/icons-material'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import 'dayjs/locale/th'
dayjs.extend(relativeTime)
dayjs.locale('th')

export default function PsychiatristNotificationsPage() {
  const [notifications, setNotifications] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/notifications').then(r => r.json()).then(d => setNotifications(d.notifications || [])).finally(() => setLoading(false))
  }, [])

  const unreadCount = notifications.filter(n => !n.isRead).length

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h5" fontWeight={700}>การแจ้งเตือน</Typography>
          {unreadCount > 0 && <Typography variant="body2" color="text.secondary">ยังไม่ได้อ่าน {unreadCount} รายการ</Typography>}
        </Box>
      </Stack>

      {loading ? <Box display="flex" justifyContent="center" py={8}><CircularProgress /></Box> :
       notifications.length === 0 ? (
        <Card><CardContent sx={{ textAlign: 'center', py: 6 }}>
          <Notifications sx={{ fontSize: 60, color: 'text.disabled', mb: 2 }} />
          <Typography color="text.secondary">ไม่มีการแจ้งเตือน</Typography>
        </CardContent></Card>
       ) : (
        <Stack spacing={1}>
          {notifications.map(n => (
            <Card key={n.id} sx={{ borderLeft: n.isRead ? 'none' : '3px solid', borderColor: 'primary.main' }}>
              <CardContent sx={{ py: 2 }}>
                <Stack direction="row" gap={2} alignItems="flex-start">
                  <Box sx={{ pt: 0.5 }}>{n.type === 'APPOINTMENT' ? <Event color="primary" /> : <Notifications color="action" />}</Box>
                  <Box flex={1}>
                    <Stack direction="row" gap={1} alignItems="center" mb={0.5}>
                      <Typography fontWeight={n.isRead ? 400 : 600}>{n.title}</Typography>
                      {!n.isRead && <Chip label="ใหม่" size="small" color="error" variant="outlined" />}
                    </Stack>
                    <Typography variant="body2" color="text.secondary">{n.message}</Typography>
                    <Typography variant="caption" color="text.disabled">{dayjs(n.createdAt).fromNow()}</Typography>
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          ))}
        </Stack>
       )}
    </Box>
  )
}
