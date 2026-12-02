import { db } from '@/lib/db'

export default async function Page() {
  const guru = await db.user.findMany({
    where: { role: 'GURU' }, orderBy: { nama: 'asc' },
    include: { _count: { select: { tugas: true, materi: true } }, asesmen: { select: { tipe: true } } },
  })
  return (
    <>
      <h2>Dashboard kepala sekolah / kurikulum</h2>
      <p className="sub">Pantau aktivitas guru dan unduh rekap nilai. Akses ini read-only.</p>
      <h3 className="sec">Aktivitas guru</h3>
      <table className="simple">
        <thead><tr><th>Nama guru</th><th>Mata pelajaran</th><th>Materi</th><th>Tugas dibuat</th><th>Ujian online</th></tr></thead>
        <tbody>{guru.map((g) => {
          const ada = g.asesmen.some((a) => a.tipe === 'UJIAN')
          return <tr key={g.id}><td>{g.nama}</td><td>{g.mapel}</td><td>{g._count.materi}</td><td>{g._count.tugas}</td><td><span className={'pill' + (ada ? ' done' : '')}>{ada ? 'Ada' : 'Belum'}</span></td></tr>
        })}</tbody>
      </table>
    </>
  )
}
