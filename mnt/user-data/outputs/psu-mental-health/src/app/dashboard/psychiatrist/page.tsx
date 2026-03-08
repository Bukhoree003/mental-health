import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { prisma } from '@/lib/prisma'
import { Box, Typography, Grid, Card, CardContent, Stack } from '@mui/material'
import { Event, Notifications } from '@mui/icons-material'

export default async function PsychiatristHomePage() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.psychiatristId) return null

  const pendingReferrals = await prisma.referral.count({
    where: { psychiatristId: session.user.psychiatristId, status: 'PENDING' },
  })

  const unread = await prisma.notification.count({
    where: { userId: session.user.id, isRead: false },
  })

  return (
    <Box>
      <Typography variant="h4" fontWeight={700} color="primary.main" mb={1}>
        สวัสดี, {session.user.displayName} 👋
      </Typography>
      <Typography color="text.secondary" mb={3}>จิตแพทย์</Typography>

      <Grid container spacing={2}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Event color="primary" sx={{ fontSize: 40 }} />
              <Typography variant="h4" fontWeight={700} color="primary.main">{pendingReferrals}</Typography>
              <Typography variant="caption" color="text.secondary">การส่งต่อที่รอดำเนินการ</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Notifications color="error" sx={{ fontSize: 40 }} />
              <Typography variant="h4" fontWeight={700} color="error.main">{unread}</Typography>
              <Typography variant="caption" color="text.secondary">การแจ้งเตือนใหม่</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  )
}
