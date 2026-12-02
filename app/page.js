import { redirect } from 'next/navigation'
import { getUser, HOME } from '@/lib/auth'

export default async function Home() {
  const u = await getUser()
  redirect(u ? HOME[u.role] : '/login')
}
