import Shell from '@/components/Shell'
import { requireRole } from '@/lib/auth'

export default async function Layout({ children }) {
  const user = await requireRole('SISWA')
  return <Shell user={user}>{children}</Shell>
}
