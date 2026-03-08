'use client'

import { useState, useEffect } from 'react'
import {
  Box, Typography, Card, CardContent, Stack, Chip, Button,
  Divider, CircularProgress, Alert
} from '@mui/material'
import { Notifications, CheckCircle, Event, Warning, Info } from '@mui/icons-material'
import dayjs from 'dayjs'
import 'dayjs/locale/th'
import relativeTime from 'dayjs/plugin/relativeTime'
dayjs.extend(relativeTime)
dayjs.locale('th')

interface Notification {
  id: string
  title: string
  message: string
  type: string
  isRead: boolean
  relatedId?: string
  relatedType?: string
  createdAt: string
}

const typeIcons: Record<string, React.ReactNode> = {
  APPOINTMENT: <Event color="primary" />,
  ALERT: <Warning color="error" />,
  REMINDER: <Info color="warning" />,
  SYSTEM: <Notifications color="action" />,
}

const typeColors: Record<string, 'primary' | 'error' | 'warning' | 'default'> = {
  APPOINTMENT: 'primary',
  ALERT: 'error',
  REMINDER: 'warning',
  SYSTEM: 'default',
}

export default function StudentNotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchNotifications()
  }, [])

  const fetchNotifications = async () => {
    try {
      const res = await fetch('/api/notifications')
      if (res.ok) {
        const data = await res.json()
        setNotifications(data.notifications || [])
      }
    } catch (error) {
      console.error('Failed to fetch notifications:', error)
    } finally {
      setLoading(false)
    }
  }

  const markAllRead = async () => {
    try {
      await fetch('/api/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ markAllRead: true }),
      })
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })))
    } catch (error) {
      console.error('Failed to mark as read:', error)
    }
  }

  const markRead = async (id: string) => {
    try {
      await fetch(`/api/notifications/${id}`, { method: 'PATCH' })
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n))
    } catch (error) {
      console.error('Failed to mark as read:', error)
    }
  }

  const unreadCount = notifications.filter(n => !n.isRead).length

  return (
    <Box>
      <Stack direction="row" alignItems="center" justifyContent="space-between" mb={3}>
        <Box>
          <Typography variant="h5" fontWeight={700}>การแจ้งเตือน</Typography>
          {unreadCount > 0 && (
            <Typography variant="body2" color="text.secondary">
              ยังไม่ได้อ่าน {unreadCount} รายการ
            </Typography>
          )}
        </Box>
        {unreadCount > 0 && (
          <Button variant="text" onClick={markAllRead}>
            ทำเครื่องหมายอ่านทั้งหมด
          </Button>
        )}
      </Stack>

      {loading ? (
        <Box display="flex" justifyContent="center" py={8}>
          <CircularProgress />
        </Box>
      ) : notifications.length === 0 ? (
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 6 }}>
            <Notifications sx={{ fontSize: 60, color: 'text.disabled', mb: 2 }} />
            <Typography color="text.secondary">ไม่มีการแจ้งเตือน</Typography>
          </CardContent>
        </Card>
      ) : (
        <Stack spacing={1}>
          {notifications.map((notification, index) => (
            <Card
              key={notification.id}
              sx={{
                bgcolor: notification.isRead ? 'background.paper' : 'primary.50',
                borderLeft: notification.isRead ? 'none' : '3px solid',
                borderColor: 'primary.main',
                cursor: !notification.isRead ? 'pointer' : 'default',
              }}
              onClick={() => !notification.isRead && markRead(notification.id)}
            >
              <CardContent sx={{ py: 2 }}>
                <Stack direction="row" alignItems="flex-start" gap={2}>
                  <Box sx={{ pt: 0.5 }}>
                    {typeIcons[notification.type] || <Notifications color="action" />}
                  </Box>
                  <Box flex={1}>
                    <Stack direction="row" alignItems="center" gap={1} mb={0.5}>
                      <Typography variant="body1" fontWeight={notification.isRead ? 400 : 600}>
                        {notification.title}
                      </Typography>
                      <Chip
                        label={notification.type === 'APPOINTMENT' ? 'นัดหมาย' :
                          notification.type === 'ALERT' ? 'แจ้งเตือน' :
                          notification.type === 'REMINDER' ? 'เตือนความจำ' : 'ระบบ'}
                        size="small"
                        color={typeColors[notification.type] || 'default'}
                      />
                      {!notification.isRead && (
                        <Chip label="ใหม่" size="small" color="error" variant="outlined" />
                      )}
                    </Stack>
                    <Typography variant="body2" color="text.secondary" mb={0.5}>
                      {notification.message}
                    </Typography>
                    <Typography variant="caption" color="text.disabled">
                      {dayjs(notification.createdAt).fromNow()}
                    </Typography>
                  </Box>
                  {!notification.isRead && (
                    <CheckCircle sx={{ color: 'primary.main', fontSize: 16, mt: 0.5 }} />
                  )}
                </Stack>
              </CardContent>
            </Card>
          ))}
        </Stack>
      )}
    </Box>
  )
}
