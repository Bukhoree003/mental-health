'use client'

import { useState } from 'react'
import { signIn, useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import {
  Box, Card, CardContent, Typography, TextField, Button,
  Alert, CircularProgress, Divider, InputAdornment, IconButton,
  Stack, Avatar
} from '@mui/material'
import { Visibility, VisibilityOff, School, Lock, Person } from '@mui/icons-material'

export default function LoginPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (status === 'authenticated' && session?.user) {
      const role = session.user.role
      if (role === 'STUDENT') router.push('/dashboard/student')
      else if (role === 'PSYCHOLOGIST') router.push('/dashboard/psychologist')
      else if (role === 'PSYCHIATRIST') router.push('/dashboard/psychiatrist')
    }
  }, [session, status, router])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const result = await signIn('psu', {
        username,
        password,
        redirect: false,
      })

      if (result?.error) {
        if (result.error === 'AccessDenied') {
          setError('ไม่มีสิทธิ์เข้าใช้งานระบบ กรุณาติดต่อผู้ดูแลระบบ')
        } else {
          setError('ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง')
        }
      }
    } catch {
      setError('เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง')
    } finally {
      setLoading(false)
    }
  }

  if (status === 'loading') {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
        <CircularProgress />
      </Box>
    )
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #1a4f8a 0%, #002960 50%, #1a4f8a 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        p: 2,
      }}
    >
      <Card sx={{ width: '100%', maxWidth: 420, borderRadius: 3 }}>
        <CardContent sx={{ p: 4 }}>
          {/* Logo & Header */}
          <Stack alignItems="center" spacing={2} mb={3}>
            <Avatar
              src="/psu-logo.png"
              sx={{ width: 80, height: 80, bgcolor: 'primary.main' }}
            >
              <School sx={{ fontSize: 48 }} />
            </Avatar>
            <Box textAlign="center">
              <Typography variant="h5" fontWeight={700} color="primary.main">
                ระบบส่งเสริมสุขภาวะทางจิต
              </Typography>
              <Typography variant="body2" color="text.secondary" mt={0.5}>
                มหาวิทยาลัยสงขลานครินทร์
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Prince of Songkla University
              </Typography>
            </Box>
          </Stack>

          <Divider sx={{ mb: 3 }}>
            <Typography variant="caption" color="text.secondary">
              เข้าสู่ระบบด้วย PSU Passport
            </Typography>
          </Divider>

          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <form onSubmit={handleLogin}>
            <Stack spacing={2.5}>
              <TextField
                fullWidth
                label="ชื่อผู้ใช้ (PSU Username)"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="รหัสนักศึกษา หรือ ชื่อ.นามสกุล"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Person color="action" />
                    </InputAdornment>
                  ),
                }}
                helperText="นักศึกษา: รหัสนักศึกษา | บุคลากร: ชื่อ.นามสกุล หรืออีเมล"
                disabled={loading}
              />

              <TextField
                fullWidth
                label="รหัสผ่าน"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Lock color="action" />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
                disabled={loading}
              />

              <Button
                type="submit"
                fullWidth
                variant="contained"
                size="large"
                disabled={loading || !username || !password}
                sx={{ py: 1.5, fontSize: '1rem' }}
              >
                {loading ? <CircularProgress size={24} color="inherit" /> : 'เข้าสู่ระบบ'}
              </Button>
            </Stack>
          </form>

          <Box mt={3} p={2} bgcolor="grey.50" borderRadius={2}>
            <Typography variant="caption" color="text.secondary" display="block">
              <strong>นักศึกษา:</strong> ใช้รหัสนักศึกษาและรหัสผ่าน PSU Passport
            </Typography>
            <Typography variant="caption" color="text.secondary" display="block" mt={0.5}>
              <strong>บุคลากร:</strong> ใช้ชื่อ.นามสกุล หรืออีเมลมหาวิทยาลัย
            </Typography>
          </Box>
        </CardContent>
      </Card>
    </Box>
  )
}
