'use client'

import {
  Box, Typography, Card, CardContent, Chip, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, Paper, Stack
} from '@mui/material'
import { Event } from '@mui/icons-material'
import dayjs from 'dayjs'
import 'dayjs/locale/th'

dayjs.locale('th')

interface Props { referrals: any[] }

const statusMap: Record<string, { label: string; color: 'warning' | 'info' | 'success' | 'error' }> = {
  PENDING: { label: 'รอดำเนินการ', color: 'warning' },
  SCHEDULED: { label: 'นัดหมายแล้ว', color: 'info' },
  COMPLETED: { label: 'เสร็จสิ้น', color: 'success' },
}

export default function PsychiatristReferralsClient({ referrals }: Props) {
  return (
    <Box>
      <Stack direction="row" alignItems="center" gap={1} mb={3}>
        <Event color="primary" />
        <Typography variant="h5" fontWeight={700}>การนัดหมายส่งต่อจากนักจิตวิทยา</Typography>
      </Stack>

      <Card>
        <CardContent>
          <TableContainer component={Paper} variant="outlined">
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: 'grey.50' }}>
                  <TableCell>นักศึกษา</TableCell>
                  <TableCell>ส่งต่อโดย</TableCell>
                  <TableCell>วันที่ส่งต่อ</TableCell>
                  <TableCell>วันเวลานัดหมาย</TableCell>
                  <TableCell>สาเหตุ</TableCell>
                  <TableCell>สถานะ</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {referrals.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                      ไม่มีข้อมูลการส่งต่อ
                    </TableCell>
                  </TableRow>
                ) : referrals.map((r) => (
                  <TableRow key={r.id} hover>
                    <TableCell>
                      <Typography variant="body2" fontWeight={600}>
                        {r.caseFile?.student?.fullNameTh || '-'}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {r.caseFile?.student?.studentCode}
                      </Typography>
                    </TableCell>
                    <TableCell>{r.psychologist?.fullName || '-'}</TableCell>
                    <TableCell>{dayjs(r.referralDate).format('D MMM BBBB')}</TableCell>
                    <TableCell>
                      {r.appointmentDate
                        ? `${dayjs(r.appointmentDate).format('D MMM BBBB')} ${r.startTime || ''}`
                        : 'ยังไม่กำหนด'}
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {r.reason || '-'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={statusMap[r.status]?.label || r.status}
                        color={statusMap[r.status]?.color || 'default'}
                        size="small"
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </Box>
  )
}
