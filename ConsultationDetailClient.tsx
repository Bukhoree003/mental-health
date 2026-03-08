'use client'

import { useState } from 'react'
import {
  Box, Typography, Card, CardContent, Grid, Stack, Button, Chip,
  Divider, Alert, Dialog, DialogTitle, DialogContent, DialogActions,
  FormControl, InputLabel, Select, MenuItem, TextField
} from '@mui/material'
import { ArrowBack, PictureAsPdf, Close, Send, CheckCircle } from '@mui/icons-material'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import dayjs from 'dayjs'
import 'dayjs/locale/th'

dayjs.locale('th')

interface Props { consultation: any }

const statusMap: Record<string, { label: string; color: 'default' | 'success' | 'error' | 'info' | 'warning' }> = {
  ACTIVE: { label: 'กำลังดำเนินการ', color: 'info' },
  CLOSED: { label: 'ปิดเคส', color: 'success' },
  FOLLOW_UP: { label: 'นัดหมายต่อเนื่อง', color: 'warning' },
  REFERRED_PSYCHIATRIST: { label: 'ส่งต่อจิตแพทย์', color: 'error' },
}

export default function ConsultationDetailClient({ consultation }: Props) {
  const router = useRouter()
  const [statusDialog, setStatusDialog] = useState(false)
  const [newStatus, setNewStatus] = useState('')
  const [referralReason, setReferralReason] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState('')

  const handleStatusChange = async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/case-files`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          caseFileId: consultation.caseFileId,
          status: newStatus,
          referralReason: newStatus === 'REFERRED_PSYCHIATRIST' ? referralReason : undefined,
        }),
      })
      if (res.ok) {
        setSuccess(`เปลี่ยนสถานะเป็น "${statusMap[newStatus]?.label}" สำเร็จ`)
        setStatusDialog(false)
        router.refresh()
      }
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }

  const Field = ({ label, value }: { label: string; value?: string | number | null }) => (
    <Box>
      <Typography variant="caption" color="text.secondary" display="block">{label}</Typography>
      <Typography variant="body1">{value || '-'}</Typography>
    </Box>
  )

  return (
    <Box>
      <Stack direction="row" alignItems="center" justifyContent="space-between" mb={3} flexWrap="wrap" gap={1}>
        <Stack direction="row" alignItems="center" gap={1}>
          <Button component={Link} href="/dashboard/psychologist/consultations" startIcon={<ArrowBack />} variant="text">กลับ</Button>
          <Typography variant="h5" fontWeight={700}>
            บันทึกการให้คำปรึกษา ครั้งที่ {consultation.sessionNumber}
          </Typography>
        </Stack>
        <Stack direction="row" gap={1}>
          <Button variant="outlined" startIcon={<PictureAsPdf />} onClick={() => window.print()}>
            Export PDF
          </Button>
          <Button variant="contained" onClick={() => { setStatusDialog(true); setNewStatus('') }}>
            เปลี่ยนสถานะเคส
          </Button>
        </Stack>
      </Stack>

      {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

      {/* Student Info */}
      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Typography variant="h6" fontWeight={600} color="primary.main" mb={2}>ข้อมูลนักศึกษา</Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6} md={3}><Field label="ชื่อ-สกุล" value={consultation.student?.fullNameTh} /></Grid>
            <Grid item xs={12} sm={6} md={3}><Field label="รหัสนักศึกษา" value={consultation.student?.studentCode} /></Grid>
            <Grid item xs={12} sm={6} md={3}><Field label="คณะ" value={consultation.student?.faculty} /></Grid>
            <Grid item xs={12} sm={6} md={3}><Field label="ชั้นปี" value={consultation.student?.year} /></Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Session Info */}
      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Typography variant="h6" fontWeight={600} color="primary.main" mb={2}>ข้อมูลการให้คำปรึกษา</Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={4}><Field label="วันที่" value={dayjs(consultation.consultDate).format('D MMMM BBBB')} /></Grid>
            <Grid item xs={12} sm={4}><Field label="เวลาเริ่มต้น" value={consultation.startTime} /></Grid>
            <Grid item xs={12} sm={4}><Field label="เวลาสิ้นสุด" value={consultation.endTime} /></Grid>
            <Grid item xs={12} sm={6}><Field label="รูปแบบการให้บริการ" value={consultation.serviceType} /></Grid>
            <Grid item xs={12} sm={6}><Field label="ผู้ให้คำปรึกษา" value={consultation.psychologist?.fullName} /></Grid>
          </Grid>
          {consultation.depressionScore !== null && (
            <>
              <Divider sx={{ my: 2 }} />
              <Typography variant="subtitle2" color="text.secondary" mb={1}>คะแนน DASS-21</Typography>
              <Stack direction="row" spacing={2} flexWrap="wrap">
                <Chip label={`ซึมเศร้า: ${consultation.depressionScore}`} size="small" color="error" />
                <Chip label={`วิตกกังวล: ${consultation.anxietyScore}`} size="small" color="warning" />
                <Chip label={`เครียด: ${consultation.stressScore}`} size="small" color="info" />
              </Stack>
            </>
          )}
        </CardContent>
      </Card>

      {/* Consultation Notes */}
      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Typography variant="h6" fontWeight={600} color="primary.main" mb={2}>บันทึกการให้คำปรึกษา</Typography>
          <Stack spacing={3}>
            {[
              { label: 'อาการสำคัญ / ปัญหาที่นำมา', key: 'chiefComplaint' },
              { label: 'ลักษณะทั่วไป (ทางกาย)', key: 'generalAppearance' },
              { label: 'พฤติกรรมและสถานการณ์ระหว่างการให้คำปรึกษา', key: 'behaviorDuringSession' },
              { label: 'สรุปการให้คำปรึกษา', key: 'sessionSummary' },
              { label: 'แผนการบำบัด / แผนการให้คำปรึกษาในครั้งต่อไป', key: 'treatmentPlan' },
            ].map(({ label, key }) => (
              <Box key={key}>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>{label}</Typography>
                <Box p={2} bgcolor="grey.50" borderRadius={1} minHeight={48}>
                  <Typography variant="body2" whiteSpace="pre-wrap">
                    {(consultation as any)[key] || '-'}
                  </Typography>
                </Box>
              </Box>
            ))}
          </Stack>
        </CardContent>
      </Card>

      {/* Signature */}
      {consultation.signatureData && (
        <Card sx={{ mb: 2 }}>
          <CardContent>
            <Typography variant="h6" fontWeight={600} color="primary.main" mb={2}>ลายเซ็นดิจิทัล</Typography>
            <img src={consultation.signatureData} alt="signature" style={{ border: '1px solid #e0e0e0', borderRadius: 8, maxWidth: 400 }} />
            {consultation.signedAt && (
              <Typography variant="caption" color="text.secondary" display="block" mt={1}>
                ลงนามเมื่อ: {dayjs(consultation.signedAt).format('D MMMM BBBB HH:mm')}
              </Typography>
            )}
          </CardContent>
        </Card>
      )}

      {/* Status Change Dialog */}
      <Dialog open={statusDialog} onClose={() => setStatusDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>เปลี่ยนสถานะเคส</DialogTitle>
        <DialogContent>
          <Stack spacing={3} sx={{ mt: 1 }}>
            <FormControl fullWidth>
              <InputLabel>สถานะใหม่</InputLabel>
              <Select value={newStatus} label="สถานะใหม่" onChange={(e) => setNewStatus(e.target.value)}>
                <MenuItem value="CLOSED">ปิดเคส (ไม่ต้องนัดหมายต่อ)</MenuItem>
                <MenuItem value="FOLLOW_UP">นัดหมายต่อเนื่อง</MenuItem>
                <MenuItem value="REFERRED_PSYCHIATRIST">ส่งต่อไปยังจิตแพทย์</MenuItem>
              </Select>
            </FormControl>

            {newStatus === 'REFERRED_PSYCHIATRIST' && (
              <TextField
                fullWidth
                multiline
                rows={3}
                label="เหตุผลในการส่งต่อ"
                value={referralReason}
                onChange={(e) => setReferralReason(e.target.value)}
                required
              />
            )}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setStatusDialog(false)}>ยกเลิก</Button>
          <Button variant="contained" onClick={handleStatusChange} disabled={loading || !newStatus}>
            {loading ? 'กำลังบันทึก...' : 'ยืนยัน'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
