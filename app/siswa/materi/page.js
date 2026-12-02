import { db } from '@/lib/db'
import { getUser } from '@/lib/auth'

export default async function Page() {
  const u = await getUser()
  const materi = await db.materi.findMany({ where: { kelasId: u.kelasId ?? -1 }, include: { guru: true }, orderBy: { id: 'desc' } })
  return (
    <>
      <h2>Materi</h2>
      <p className="sub">Materi yang dibagikan guru untuk kelasmu.</p>
      <table className="simple">
        <thead><tr><th>Judul</th><th>Mata pelajaran</th><th>Tipe</th><th></th></tr></thead>
        <tbody>{materi.map((m) => (
          <tr key={m.id}><td>{m.judul}</td><td>{m.guru.mapel}</td><td>{m.tipe}</td><td><a className="pill done" href={m.url} target="_blank">Buka</a></td></tr>
        ))}</tbody>
      </table>
    </>
  )
}
