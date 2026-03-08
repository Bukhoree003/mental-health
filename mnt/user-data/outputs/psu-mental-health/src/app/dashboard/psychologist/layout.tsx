import { redirect } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import DashboardLayout from '@/components/layout/DashboardLayout'

export default async function PsychologistDashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions)

  if (!session?.user) redirect('/login')
  if (session.user.role !== 'PSYCHOLOGIST') redirect(`/dashboard/${session.user.role.toLowerCase()}`)

  return <DashboardLayout>{children}</DashboardLayout>
}
