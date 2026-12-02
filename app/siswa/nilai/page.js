import { getUser } from '@/lib/auth'
import { rekap } from '@/lib/rekap'

export default async function Page() {
  const u = await getUser()
  const rows = await rekap({ siswaId: u.id })
  return (
    <>
      <h2>Nilai</h2>
      <p className="sub">Rata-rata nilai kamu per mata pelajaran.</p>
      <table className="simple">
        <thead><tr><th>Mapel</th><th>Guru</th><th>Kuis</th><th>Ujian</th><th>Tugas</th><th>Rata-rata</th></tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i}><td>{r.mapel}</td><td>{r.guru}</td><td>{r.kuis ?? '—'}</td><td>{r.ujian ?? '—'}</td><td>{r.tugas ?? '—'}</td><td>{r.rata ?? '—'}</td></tr>)}</tbody>
      </table>
    </>
  )
}
