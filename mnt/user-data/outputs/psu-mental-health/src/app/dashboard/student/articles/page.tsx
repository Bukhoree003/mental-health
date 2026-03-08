'use client'

import { useState, useEffect } from 'react'
import {
  Box, Typography, Grid, Card, CardContent, CardActions, Chip,
  Button, Select, MenuItem, FormControl, InputLabel, Stack, Dialog,
  DialogTitle, DialogContent, IconButton, Divider
} from '@mui/material'
import { Article, Close, OpenInNew } from '@mui/icons-material'
import { SeverityLevel } from '@prisma/client'

const levelColors: Record<SeverityLevel, { color: string; bg: string; label: string }> = {
  NORMAL: { color: '#757575', bg: '#f5f5f5', label: 'ทั่วไป' },
  MILD: { color: '#2e7d32', bg: '#e8f5e9', label: 'เล็กน้อย' },
  MODERATE: { color: '#f9a825', bg: '#fffde7', label: 'ปานกลาง' },
  SEVERE: { color: '#e65100', bg: '#fff3e0', label: 'รุนแรง' },
  VERY_SEVERE: { color: '#c62828', bg: '#ffebee', label: 'รุนแรงมาก' },
}

interface ArticleItem {
  id: string
  title: string
  content: string
  targetLevel: SeverityLevel
  targetDimension: string
  createdAt: string
}

export default function StudentArticlesPage() {
  const [articles, setArticles] = useState<ArticleItem[]>([])
  const [filter, setFilter] = useState('')
  const [selected, setSelected] = useState<ArticleItem | null>(null)

  useEffect(() => {
    const params = filter ? `?level=${filter}` : ''
    fetch(`/api/articles${params}`)
      .then((r) => r.json())
      .then(setArticles)
  }, [filter])

  return (
    <Box>
      <Stack direction="row" alignItems="center" justifyContent="space-between" mb={3}>
        <Box>
          <Typography variant="h4" fontWeight={700} color="primary.main">บทความดูแลสุขภาพจิต</Typography>
          <Typography color="text.secondary">เรียนรู้วิธีดูแลสุขภาพจิตของคุณ</Typography>
        </Box>
        <FormControl size="small" sx={{ minWidth: 150 }}>
          <InputLabel>กรองตามระดับ</InputLabel>
          <Select value={filter} label="กรองตามระดับ" onChange={(e) => setFilter(e.target.value)}>
            <MenuItem value="">ทั้งหมด</MenuItem>
            {Object.entries(levelColors).map(([k, v]) => (
              <MenuItem key={k} value={k}>{v.label}</MenuItem>
            ))}
          </Select>
        </FormControl>
      </Stack>

      <Grid container spacing={2}>
        {articles.map((a) => {
          const level = levelColors[a.targetLevel]
          return (
            <Grid item xs={12} sm={6} md={4} key={a.id}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <CardContent sx={{ flex: 1 }}>
                  <Stack direction="row" spacing={1} mb={1}>
                    <Chip label={level.label} size="small" sx={{ bgcolor: level.bg, color: level.color, fontWeight: 600 }} />
                    {a.targetDimension !== 'ALL' && (
                      <Chip label={a.targetDimension} size="small" variant="outlined" />
                    )}
                  </Stack>
                  <Typography variant="h6" fontWeight={600} mb={1}>{a.title}</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{
                    display: '-webkit-box', WebkitLineClamp: 3,
                    WebkitBoxOrient: 'vertical', overflow: 'hidden'
                  }}>
                    {a.content.replace(/[#*`]/g, '')}
                  </Typography>
                </CardContent>
                <CardActions>
                  <Button size="small" onClick={() => setSelected(a)}>อ่านเพิ่มเติม</Button>
                </CardActions>
              </Card>
            </Grid>
          )
        })}
      </Grid>

      <Dialog open={!!selected} onClose={() => setSelected(null)} maxWidth="md" fullWidth>
        {selected && (
          <>
            <DialogTitle>
              <Stack direction="row" alignItems="center" justifyContent="space-between">
                <Typography variant="h6" fontWeight={600}>{selected.title}</Typography>
                <IconButton onClick={() => setSelected(null)}><Close /></IconButton>
              </Stack>
            </DialogTitle>
            <Divider />
            <DialogContent>
              <Box sx={{ '& pre': { whiteSpace: 'pre-wrap', fontFamily: 'inherit' } }}>
                <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
                  {selected.content}
                </Typography>
              </Box>
            </DialogContent>
          </>
        )}
      </Dialog>
    </Box>
  )
}
