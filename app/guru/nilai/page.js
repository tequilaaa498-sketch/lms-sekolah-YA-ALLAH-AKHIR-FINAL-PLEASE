import { db } from '@/lib/db'
import { getUser } from '@/lib/auth'
import { rekap } from '@/lib/rekap'

export default async function Page({ searchParams }) {
  const { kelasId } = await searchParams
  const u = await getUser()
  const [kelas, rows] = await Promise.all([
    db.kelas.findMany({ orderBy: { nama: 'asc' } }),
    rekap({ guruId: u.id, kelasId: kelasId ? Number(kelasId) : undefined }),
  ])
  return (
    <>
      <h2>Generate nilai</h2>
      <p className="sub">Rekap nilai {u.mapel || 'mapel kamu'} — rata-rata kuis, ujian, dan tugas per siswa.</p>
      <form className="form">
        <select name="kelasId" defaultValue={kelasId || ''}><option value="">Semua kelas</option>{kelas.map((k) => <option key={k.id} value={k.id}>{k.nama}</option>)}</select>
        <button className="btn">Generate</button>
      </form>
      <table className="simple">
        <thead><tr><th>Siswa</th><th>Kelas</th><th>Kuis</th><th>Ujian</th><th>Tugas</th><th>Rata-rata</th></tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i}><td>{r.siswa}</td><td>{r.kelas}</td><td>{r.kuis ?? '—'}</td><td>{r.ujian ?? '—'}</td><td>{r.tugas ?? '—'}</td><td>{r.rata ?? '—'}</td></tr>)}</tbody>
      </table>
    </>
  )
}
