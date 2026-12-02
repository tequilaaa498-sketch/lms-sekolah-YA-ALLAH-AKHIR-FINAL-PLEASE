'use client'
import { useActionState } from 'react'
import { login } from '@/lib/actions'

export default function Login() {
  const [state, action, pending] = useActionState(login, null)
  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-head">
          <h1>LMS Sekolah</h1>
          <p>Satu pintu masuk untuk semua peran — admin, guru, siswa, kepsek, dan kurikulum.</p>
        </div>
        <form action={action} className="auth-body">
          <h2>Masuk</h2>
          <p className="sub">Masukkan email dan password sekolah kamu.</p>
          <div className="field"><label>Email</label><input name="email" type="email" placeholder="nama@sekolah.sch.id" required /></div>
          <div className="field"><label>Password</label><input name="password" type="password" placeholder="••••••••" required /></div>
          {state?.error && <p className="err">{state.error}</p>}
          <button className="btn-primary" disabled={pending}>{pending ? 'Memproses…' : 'Masuk'}</button>
          <p className="note">Sistem otomatis mengarahkan ke dashboard sesuai peran akunmu.</p>
        </form>
      </div>
    </div>
  )
}
