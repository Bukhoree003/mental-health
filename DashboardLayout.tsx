'use client'

import { useState } from 'react'
import { useSession, signOut } from 'next-auth/react'
import { useRouter, usePathname } from 'next/navigation'
import {
  Box, Drawer, AppBar, Toolbar, List, ListItem, ListItemButton,
  ListItemIcon, ListItemText, Typography, IconButton, Avatar,
  Divider, Badge, Menu, MenuItem, Tooltip, Chip
} from '@mui/material'
import {
  Menu as MenuIcon, Dashboard, Event, Assessment, Article,
  People, Notifications, Logout, Person, BarChart, Warning,
  Schedule, Search, ExitToApp, NotificationsNone
} from '@mui/icons-material'
import { Role } from '@prisma/client'
import Link from 'next/link'

const DRAWER_WIDTH = 260

interface NavItem {
  label: string
  href: string
  icon: React.ReactNode
  badge?: number
}

const studentNav: NavItem[] = [
  { label: 'หน้าหลัก', href: '/dashboard/student', icon: <Dashboard /> },
  { label: 'ผลการประเมิน DASS-21', href: '/dashboard/student/assessment', icon: <Assessment /> },
  { label: 'นัดหมายขอรับคำปรึกษา', href: '/dashboard/student/appointments', icon: <Event /> },
  { label: 'บทความดูแลสุขภาพจิต', href: '/dashboard/student/articles', icon: <Article /> },
  { label: 'การแจ้งเตือน', href: '/dashboard/student/notifications', icon: <NotificationsNone /> },
]

const psychologistNav: NavItem[] = [
  { label: 'หน้าหลัก', href: '/dashboard/psychologist', icon: <Dashboard /> },
  { label: 'เคสเร่งด่วน (Alert)', href: '/dashboard/psychologist/alerts', icon: <Warning /> },
  { label: 'การนัดหมาย', href: '/dashboard/psychologist/appointments', icon: <Event /> },
  { label: 'บันทึกการให้คำปรึกษา', href: '/dashboard/psychologist/consultations', icon: <Assessment /> },
  { label: 'ค้นหานักศึกษา', href: '/dashboard/psychologist/students', icon: <Search /> },
  { label: 'Dashboard & รายงาน', href: '/dashboard/psychologist/dashboard', icon: <BarChart /> },
  { label: 'ตารางเวลาทำงาน', href: '/dashboard/psychologist/schedule', icon: <Schedule /> },
  { label: 'บทความ Self Care', href: '/dashboard/psychologist/articles', icon: <Article /> },
  { label: 'การแจ้งเตือน', href: '/dashboard/psychologist/notifications', icon: <NotificationsNone /> },
]

const psychiatristNav: NavItem[] = [
  { label: 'หน้าหลัก', href: '/dashboard/psychiatrist', icon: <Dashboard /> },
  { label: 'การนัดหมายส่งต่อ', href: '/dashboard/psychiatrist/referrals', icon: <Event /> },
  { label: 'ตารางเวลาทำงาน', href: '/dashboard/psychiatrist/schedule', icon: <Schedule /> },
  { label: 'การแจ้งเตือน', href: '/dashboard/psychiatrist/notifications', icon: <NotificationsNone /> },
]

function getRoleLabel(role: Role) {
  if (role === 'STUDENT') return { label: 'นักศึกษา', color: 'primary' as const }
  if (role === 'PSYCHOLOGIST') return { label: 'นักจิตวิทยา', color: 'success' as const }
  if (role === 'PSYCHIATRIST') return { label: 'จิตแพทย์', color: 'error' as const }
  return { label: role, color: 'default' as const }
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession()
  const pathname = usePathname()
  const router = useRouter()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)

  if (!session?.user) return null

  const { role, displayName } = session.user
  const navItems = role === 'STUDENT' ? studentNav : role === 'PSYCHOLOGIST' ? psychologistNav : psychiatristNav
  const roleInfo = getRoleLabel(role)

  const drawer = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <Box sx={{ p: 2, bgcolor: 'primary.main', color: 'white' }}>
        <Typography variant="subtitle2" fontWeight={600} noWrap>
          ระบบส่งเสริมสุขภาวะทางจิต
        </Typography>
        <Typography variant="caption" sx={{ opacity: 0.8 }}>
          มหาวิทยาลัยสงขลานครินทร์
        </Typography>
      </Box>

      {/* User info */}
      <Box sx={{ p: 2, bgcolor: 'primary.dark', color: 'white', display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Avatar sx={{ bgcolor: 'secondary.main', width: 40, height: 40, fontSize: '1rem' }}>
          {displayName?.[0] || 'U'}
        </Avatar>
        <Box flex={1} minWidth={0}>
          <Typography variant="body2" fontWeight={600} noWrap>
            {displayName || session.user.psuId}
          </Typography>
          <Chip label={roleInfo.label} color={roleInfo.color} size="small" sx={{ mt: 0.5, height: 18, fontSize: '0.65rem' }} />
        </Box>
      </Box>

      <Divider />

      {/* Navigation */}
      <List sx={{ flex: 1, py: 1 }}>
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
          return (
            <ListItem key={item.href} disablePadding>
              <ListItemButton
                component={Link}
                href={item.href}
                selected={isActive}
                sx={{
                  mx: 1, borderRadius: 2, mb: 0.5,
                  '&.Mui-selected': {
                    bgcolor: 'primary.main',
                    color: 'white',
                    '& .MuiListItemIcon-root': { color: 'white' },
                    '&:hover': { bgcolor: 'primary.dark' },
                  },
                }}
                onClick={() => setMobileOpen(false)}
              >
                <ListItemIcon sx={{ minWidth: 36 }}>{item.icon}</ListItemIcon>
                <ListItemText
                  primary={item.label}
                  primaryTypographyProps={{ fontSize: '0.875rem', fontWeight: isActive ? 600 : 400 }}
                />
                {item.badge && <Badge badgeContent={item.badge} color="error" />}
              </ListItemButton>
            </ListItem>
          )
        })}
      </List>

      <Divider />
      <List>
        <ListItem disablePadding>
          <ListItemButton
            onClick={() => signOut({ callbackUrl: '/login' })}
            sx={{ mx: 1, borderRadius: 2 }}
          >
            <ListItemIcon sx={{ minWidth: 36 }}><ExitToApp color="error" /></ListItemIcon>
            <ListItemText primary="ออกจากระบบ" primaryTypographyProps={{ fontSize: '0.875rem', color: 'error.main' }} />
          </ListItemButton>
        </ListItem>
      </List>
    </Box>
  )

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      {/* AppBar (mobile) */}
      <AppBar
        position="fixed"
        sx={{ zIndex: (theme) => theme.zIndex.drawer + 1, display: { md: 'none' } }}
      >
        <Toolbar>
          <IconButton color="inherit" edge="start" onClick={() => setMobileOpen(true)}>
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" flex={1} fontWeight={600} noWrap>
            PSU Mental Health
          </Typography>
        </Toolbar>
      </AppBar>

      {/* Drawer */}
      <Box component="nav" sx={{ width: { md: DRAWER_WIDTH }, flexShrink: { md: 0 } }}>
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{ display: { xs: 'block', md: 'none' }, '& .MuiDrawer-paper': { width: DRAWER_WIDTH } }}
        >
          {drawer}
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{ display: { xs: 'none', md: 'block' }, '& .MuiDrawer-paper': { width: DRAWER_WIDTH, boxSizing: 'border-box' } }}
          open
        >
          {drawer}
        </Drawer>
      </Box>

      {/* Main content */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          mt: { xs: 8, md: 0 },
          width: { md: `calc(100% - ${DRAWER_WIDTH}px)` },
          bgcolor: 'background.default',
          minHeight: '100vh',
        }}
      >
        {children}
      </Box>
    </Box>
  )
}
