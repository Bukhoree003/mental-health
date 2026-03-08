import { redirect } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { authOptions } from './api/auth/[...nextauth]/route'

export default async function Home() {
  const session = await getServerSession(authOptions)

  if (!session?.user) {
    redirect('/login')
  }

  const role = session.user.role
  if (role === 'STUDENT') redirect('/dashboard/student')
  if (role === 'PSYCHOLOGIST') redirect('/dashboard/psychologist')
  if (role === 'PSYCHIATRIST') redirect('/dashboard/psychiatrist')

  redirect('/login')
}
