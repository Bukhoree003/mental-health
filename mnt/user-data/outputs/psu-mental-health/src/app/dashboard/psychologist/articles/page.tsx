'use client'

import { useState, useEffect } from 'react'
import {
  Box, Typography, Stack, Button, Card, CardContent, CardActions,
  Grid, Chip, Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Select, MenuItem, FormControl, InputLabel, Switch,
  FormControlLabel, Alert, IconButton
} from '@mui/material'
import { Add, Edit, Delete } from '@mui/icons-material'
import { SeverityLevel } from '@prisma/client'

const levelColors: Record<SeverityLevel, { color: string; bg: string; label: string }> = {
  NORMAL: { color: '#757575', bg: '#f5f5f5', label: 'ทั่วไป' },
  MILD: { color: '#2e7d32', bg: '#e8f5e9', label: 'เล็กน้อย' },
  MODERATE: { color: '#f9a825', bg: '#fffde7', label: 'ปานกลาง' },
  SEVERE: { color: '#e65100', bg: '#fff3e0', label: 'รุนแรง' },
  VERY_SEVERE: { color: '#c62828', bg: '#ffebee', label: 'รุนแรงมาก' },
}

const DIMENSIONS = ['ALL', 'DEPRESSION', 'ANXIETY', 'STRESS']
const DIMENSION_LABELS: Record<string, string> = {
  ALL: 'ทั้งหมด', DEPRESSION: 'ซึมเศร้า', ANXIETY: 'วิตกกังวล', STRESS: 'เครียด'
}

interface ArticleItem {
  id: string
  title: string
  content: string
  targetLevel: SeverityLevel
  targetDimension: string
  isPublished: boolean
}

const emptyForm = { title: '', content: '', targetLevel: 'NORMAL' as SeverityLevel, targetDimension: 'ALL', isPublished: true }

export default function PsychologistArticlesPage() {
  const [articles, setArticles] = useState<ArticleItem[]>([])
  const [dialog, setDialog] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [success, setSuccess] = useState('')

  useEffect(() => {
    fetch('/api/articles').then((r) => r.json()).then(setArticles)
  }, [])

  const handleOpen = (article?: ArticleItem) => {
    if (article) {
      setEditId(article.id)
      setForm({ title: article.title, content: article.content, targetLevel: article.targetLevel, targetDimension: article.targetDimension, isPublished: article.isPublished })
    } else {
      setEditId(null)
      setForm(emptyForm)
    }
    setDialog(true)
  }

  const handleSave = async () => {
    const method = editId ? 'PATCH' : 'POST'
    const url = editId ? `/api/articles/${editId}` : '/api/articles'
    const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
    const data = await res.json()
    if (editId) {
      setArticles(articles.map((a) => a.id === editId ? data : a))
      setSuccess('แก้ไขบทความเรียบร้อยแล้ว')
    } else {
      setArticles([data, ...articles])
      setSuccess('เพิ่มบทความเรียบร้อยแล้ว')
    }
    setDialog(false)
  }

  const handleDelete = async () => {
    await fetch(`/api/articles/${deleteId}`, { method: 'DELETE' })
    setArticles(articles.filter((a) => a.id !== deleteId))
    setDeleteId(null)
    setSuccess('ลบบทความเรียบร้อยแล้ว')
  }

  return (
    <Box>
      <Stack direction="row" alignItems="center" justifyContent="space-between" mb={3}>
        <Box>
          <Typography variant="h4" fontWeight={700} color="primary.main">จัดการบทความ Self Care</Typography>
          <Typography color="text.secondary">เพิ่ม แก้ไข หรือลบบทความแนะนำการดูแลสุขภาพจิต</Typography>
        </Box>
        <Button variant="contained" startIcon={<Add />} onClick={() => handleOpen()}>เพิ่มบทความ</Button>
      </Stack>

      {success && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>{success}</Alert>}

      <Grid container spacing={2}>
        {articles.map((a) => {
          const level = levelColors[a.targetLevel]
          return (
            <Grid item xs={12} sm={6} md={4} key={a.id}>
              <Card>
                <CardContent>
                  <Stack direction="row" spacing={1} mb={1} flexWrap="wrap">
                    <Chip label={level.label} size="small" sx={{ bgcolor: level.bg, color: level.color, fontWeight: 600 }} />
                    <Chip label={DIMENSION_LABELS[a.targetDimension]} size="small" variant="outlined" />
                    {!a.isPublished && <Chip label="ซ่อน" size="small" color="warning" />}
                  </Stack>
                  <Typography variant="h6" fontWeight={600} mb={1}>{a.title}</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{
                    display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden'
                  }}>
                    {a.content.replace(/[#*`]/g, '')}
                  </Typography>
                </CardContent>
                <CardActions>
                  <Button size="small" startIcon={<Edit />} onClick={() => handleOpen(a)}>แก้ไข</Button>
                  <Button size="small" color="error" startIcon={<Delete />} onClick={() => setDeleteId(a.id)}>ลบ</Button>
                </CardActions>
              </Card>
            </Grid>
          )
        })}
      </Grid>

      {/* Create/Edit Dialog */}
      <Dialog open={dialog} onClose={() => setDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>{editId ? 'แก้ไขบทความ' : 'เพิ่มบทความใหม่'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} mt={1}>
            <TextField fullWidth label="หัวข้อบทความ" value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })} />
            <Stack direction="row" spacing={2}>
              <FormControl fullWidth>
                <InputLabel>ระดับที่เหมาะสม</InputLabel>
                <Select value={form.targetLevel} label="ระดับที่เหมาะสม"
                  onChange={(e) => setForm({ ...form, targetLevel: e.target.value as SeverityLevel })}>
                  {Object.entries(levelColors).map(([k, v]) => <MenuItem key={k} value={k}>{v.label}</MenuItem>)}
                </Select>
              </FormControl>
              <FormControl fullWidth>
                <InputLabel>ด้านที่เกี่ยวข้อง</InputLabel>
                <Select value={form.targetDimension} label="ด้านที่เกี่ยวข้อง"
                  onChange={(e) => setForm({ ...form, targetDimension: e.target.value })}>
                  {DIMENSIONS.map((d) => <MenuItem key={d} value={d}>{DIMENSION_LABELS[d]}</MenuItem>)}
                </Select>
              </FormControl>
            </Stack>
            <TextField fullWidth multiline rows={10} label="เนื้อหาบทความ (รองรับ Markdown)" value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })} />
            <FormControlLabel control={<Switch checked={form.isPublished} onChange={(e) => setForm({ ...form, isPublished: e.target.checked })} />}
              label="เผยแพร่บทความ" />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialog(false)}>ยกเลิก</Button>
          <Button variant="contained" onClick={handleSave} disabled={!form.title || !form.content}>บันทึก</Button>
        </DialogActions>
      </Dialog>

      {/* Delete confirm dialog */}
      <Dialog open={!!deleteId} onClose={() => setDeleteId(null)}>
        <DialogTitle>ยืนยันการลบบทความ</DialogTitle>
        <DialogContent>
          <Typography>คุณต้องการลบบทความนี้ใช่หรือไม่? การดำเนินการนี้ไม่สามารถย้อนกลับได้</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteId(null)}>ยกเลิก</Button>
          <Button variant="contained" color="error" onClick={handleDelete}>ลบบทความ</Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
