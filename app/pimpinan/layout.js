import Shell from '@/components/Shell'
import { requireRole } from '@/lib/auth'

export default async function Layout({ children }) {
  const user = await requireRole('KEPSEK', 'KURIKULUM')
  return <Shell user={user}>{children}</Shell>
}
