import { readFile } from 'fs/promises'
import path from 'path'
import { getUser } from '@/lib/auth'

export async function GET(_, { params }) {
  if (!(await getUser())) return new Response('Unauthorized', { status: 401 })
  const { nama } = await params
  try {
    const buf = await readFile(path.join('uploads', path.basename(nama)))
    return new Response(buf, { headers: { 'Content-Type': 'application/pdf' } })
  } catch { return new Response('Tidak ditemukan', { status: 404 }) }
}
