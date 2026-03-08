'use client'

import {
  Box, Typography, Card, CardContent, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Paper, Button, Stack, Chip
} from '@mui/material'
import { Add, Assessment } from '@mui/icons-material'
import Link from 'next/link'
import dayjs from 'dayjs'
import 'dayjs/locale/th'

dayjs.locale('th')

interface Props { consultations: any[] }

export default function ConsultationsListClient({ consultations }: Props) {
  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h5" fontWeight={700}>บันทึกการให้คำปรึกษา</Typography>
        <Button variant="contained" component={Link} href="/dashboard/psychologist/consultations/new" startIcon={<Add />}>
          บันทึกการให้คำปรึกษาใหม่
        </Button>
      </Stack>

      <Card>
        <CardContent>
          <TableContainer component={Paper} variant="outlined">
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: 'grey.50' }}>
                  <TableCell>ครั้งที่</TableCell>
                  <TableCell>นักศึกษา</TableCell>
                  <TableCell>วันที่ให้คำปรึกษา</TableCell>
                  <TableCell>เวลา</TableCell>
                  <TableCell>รูปแบบบริการ</TableCell>
                  <TableCell>การดำเนินการ</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {consultations.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                      ยังไม่มีบันทึกการให้คำปรึกษา
                    </TableCell>
                  </TableRow>
                ) : consultations.map((c) => (
                  <TableRow key={c.id} hover>
                    <TableCell>{c.sessionNumber}</TableCell>
                    <TableCell>
                      <Typography variant="body2" fontWeight={600}>
                        {c.student?.fullNameTh || '-'}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {c.student?.studentCode}
                      </Typography>
                    </TableCell>
                    <TableCell>{dayjs(c.consultDate).format('D MMM BBBB')}</TableCell>
                    <TableCell>{c.startTime} - {c.endTime} น.</TableCell>
                    <TableCell>
                      <Chip label={c.serviceType || '-'} size="small" variant="outlined" />
                    </TableCell>
                    <TableCell>
                      <Button
                        size="small"
                        component={Link}
                        href={`/dashboard/psychologist/consultations/${c.id}`}
                        startIcon={<Assessment />}
                      >
                        ดูรายละเอียด
                      </Button>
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
