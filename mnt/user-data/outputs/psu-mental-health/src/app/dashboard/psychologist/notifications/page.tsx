'use client'

import { useState, useEffect } from 'react'
import {
  Box, Typography, Card, CardContent, Stack, Chip, Button, CircularProgress
} from '@mui/material'
import { Notifications, CheckCircle, Event, Warning, Info } from '@mui/icons-material'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import 'dayjs/locale/th'
dayjs.extend(relativeTime)
dayjs.locale('th')

interface Notification {
  id: string
  title: string
  message: string
  type: string
  isRead: boolean
  createdAt: string
}

export default function PsychologistNotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { fetchNotifications() }, [])

  const fetchNotifications = async () => {
    try {
      const res = await fetch('/api/notifications')
      if (res.ok) {
        const data = await res.json()
        setNotifications(data.notifications || [])
      }
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }

  const markAllRead = async () => {
    await fetch('/api/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ markAllRead: true }),
    })
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })))
  }

  const unreadCount = notifications.filter(n => !n.isRead).length

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h5" fontWeight={700}>การแจ้งเตือน</Typography>
          {unreadCount > 0 && <Typography variant="body2" color="text.secondary">ยังไม่ได้อ่าน {unreadCount} รายการ</Typography>}
        </Box>
        {unreadCount > 0 && <Button onClick={markAllRead}>ทำเครื่องหมายอ่านทั้งหมด</Button>}
      </Stack>

      {loading ? (
        <Box display="flex" justifyContent="center" py={8}><CircularProgress /></Box>
      ) : notifications.length === 0 ? (
        <Card><CardContent sx={{ textAlign: 'center', py: 6 }}>
          <Notifications sx={{ fontSize: 60, color: 'text.disabled', mb: 2 }} />
          <Typography color="text.secondary">ไม่มีการแจ้งเตือน</Typography>
        </CardContent></Card>
      ) : (
        <Stack spacing={1}>
          {notifications.map((n) => (
            <Card key={n.id} sx={{ borderLeft: n.isRead ? 'none' : '3px solid', borderColor: 'primary.main', bgcolor: n.isRead ? 'background.paper' : 'blue.50' }}>
              <CardContent sx={{ py: 2 }}>
                <Stack direction="row" alignItems="flex-start" gap={2}>
                  <Box sx={{ pt: 0.5 }}>
                    {n.type === 'APPOINTMENT' ? <Event color="primary" /> :
                     n.type === 'ALERT' ? <Warning color="error" /> : <Notifications color="action" />}
                  </Box>
                  <Box flex={1}>
                    <Stack direction="row" gap={1} alignItems="center" mb={0.5} flexWrap="wrap">
                      <Typography variant="body1" fontWeight={n.isRead ? 400 : 600}>{n.title}</Typography>
                      {!n.isRead && <Chip label="ใหม่" size="small" color="error" variant="outlined" />}
                    </Stack>
                    <Typography variant="body2" color="text.secondary">{n.message}</Typography>
                    <Typography variant="caption" color="text.disabled" mt={0.5} display="block">
                      {dayjs(n.createdAt).fromNow()}
                    </Typography>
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
