import Link from 'next/link'
import { db } from '@/lib/db'
import { getUser } from '@/lib/auth'

export default async function Page() {
  const u = await getUser()
  const list = await db.asesmen.findMany({
    where: { kelasId: u.kelasId ?? -1 }, orderBy: { id: 'desc' },
    include: { guru: true, percobaan: { where: { siswaId: u.id } }, _count: { select: { soal: true } } },
  })
  return (
    <>
      <h2>Assessmen</h2>
      <p className="sub">Kuis dan ujian dari guru. Setiap assessmen hanya bisa dikerjakan satu kali.</p>
      <table className="simple">
        <thead><tr><th>Judul</th><th>Tipe</th><th>Mapel</th><th>Soal</th><th>Status</th></tr></thead>
        <tbody>{list.map((a) => (
          <tr key={a.id}><td>{a.judul}</td><td>{a.tipe === 'KUIS' ? 'Kuis' : 'Ujian'}</td><td>{a.guru.mapel}</td><td>{a._count.soal}</td>
            <td>{a.percobaan[0] ? <span className="pill done">Nilai: {a.percobaan[0].nilai}</span> : <Link className="pill" href={`/siswa/assessmen/${a.id}`}>Kerjakan</Link>}</td></tr>
        ))}</tbody>
      </table>
    </>
  )
}
