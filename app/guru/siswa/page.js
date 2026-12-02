import { db } from '@/lib/db'

export default async function Page() {
  const siswa = await db.user.findMany({ where: { role: 'SISWA' }, include: { kelas: true }, orderBy: [{ kelasId: 'asc' }, { nama: 'asc' }] })
  return (
    <>
      <h2>Siswa & kelas</h2>
      <p className="sub">Daftar siswa per kelas.</p>
      <table className="simple">
        <thead><tr><th>Nama</th><th>Kelas</th><th>Email</th></tr></thead>
        <tbody>{siswa.map((s) => <tr key={s.id}><td>{s.nama}</td><td>{s.kelas?.nama || '—'}</td><td>{s.email}</td></tr>)}</tbody>
      </table>
    </>
  )
}
