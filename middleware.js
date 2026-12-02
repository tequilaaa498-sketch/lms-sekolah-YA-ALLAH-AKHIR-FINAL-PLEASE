import { NextResponse } from 'next/server'
import { jwtVerify } from 'jose'

const HOME = { ADMIN: '/admin', GURU: '/guru', SISWA: '/siswa', KEPSEK: '/pimpinan', KURIKULUM: '/pimpinan' }

export async function middleware(req) {
  let role = null
  try {
    const t = req.cookies.get('sesi')?.value
    role = (await jwtVerify(t, new TextEncoder().encode(process.env.AUTH_SECRET))).payload.role
  } catch {}
  if (!role) return NextResponse.redirect(new URL('/login', req.url))
  if (!req.nextUrl.pathname.startsWith(HOME[role])) return NextResponse.redirect(new URL(HOME[role], req.url))
  return NextResponse.next()
}
export const config = { matcher: ['/admin/:path*', '/guru/:path*', '/siswa/:path*', '/pimpinan/:path*'] }
