import { notFound } from 'next/navigation'
import { db } from '@/lib/db'
import { editUser } from '@/lib/actions'

export default async function Page({ params }) {
  const { id } = await params
  const u = await db.user.findUnique({ where: { id: Number(id) } })
  if (!u || u.role === 'ADMIN') notFound()
  const kelas = u.role === 'SISWA' ? await db.kelas.findMany({ orderBy: { nama: 'asc' } }) : []
  return (
    <>
      <h2>Edit akun</h2>
      <p className="sub">{u.role} — kosongkan password jika tidak ingin mengubahnya.</p>
      <form action={editUser.bind(null, u.id)} className="form col">
        <input name="nama" defaultValue={u.nama} required />
        <input name="email" type="email" defaultValue={u.email} required />
        {u.role === 'GURU' && <input name="mapel" defaultValue={u.mapel ?? ''} placeholder="Mata pelajaran" />}
        {u.role === 'SISWA' && <select name="kelasId" defaultValue={u.kelasId ?? ''}><option value="">Tanpa kelas</option>{kelas.map((k) => <option key={k.id} value={k.id}>{k.nama}</option>)}</select>}
        <input name="password" placeholder="Password baru (opsional)" />
        <button className="btn">Simpan</button>
      </form>
    </>
  )
}
