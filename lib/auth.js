import { SignJWT, jwtVerify } from 'jose'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { db } from './db'

const key = () => new TextEncoder().encode(process.env.AUTH_SECRET)
export const HOME = { ADMIN: '/admin', GURU: '/guru', SISWA: '/siswa', KEPSEK: '/pimpinan', KURIKULUM: '/pimpinan' }

export async function setSession(user) {
  const token = await new SignJWT({ role: user.role })
    .setSubject(String(user.id)).setProtectedHeader({ alg: 'HS256' }).setExpirationTime('8h').sign(key())
  ;(await cookies()).set('sesi', token, { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 8 })
}
export async function clearSession() { (await cookies()).delete('sesi') }

export async function getUser() {
  const t = (await cookies()).get('sesi')?.value
  if (!t) return null
  try {
    const { payload } = await jwtVerify(t, key())
    return await db.user.findUnique({ where: { id: Number(payload.sub) }, include: { kelas: true } })
  } catch { return null }
}
export async function requireRole(...roles) {
  const u = await getUser()
  if (!u) redirect('/login')
  if (!roles.includes(u.role)) redirect(HOME[u.role])
  return u
}
