import { db } from '@/lib/db'
import { getUser } from '@/lib/auth'
import { Tiles } from '@/components/Ui'

export default async function Page() {
  const u = await getUser()
  const tugas = await db.tugas.findMany({
    where: { guruId: u.id }, orderBy: { id: 'desc' }, take: 5,
    include: { kelas: { include: { _count: { select: { siswa: true } } } }, _count: { select: { pengumpulan: true } } },
  })
  return (
    <>
      <h2>Dashboard guru</h2>
      <p className="sub">Kelola materi, tugas, dan penilaian untuk kelas kamu.</p>
      <Tiles items={[
        ['/guru/siswa', 'SK', 'Siswa & kelas', 'Lihat daftar siswa per kelas.'],
        ['/guru/assessmen', 'AS', 'Assessmen', 'Bikin kuis atau ujian online (dinilai otomatis).'],
        ['/guru/materi', 'MT', 'Upload materi', 'Bagikan materi dalam bentuk PDF atau tautan.'],
        ['/guru/tugas', 'TG', 'Tugas', 'Buat tugas dan nilai hasil kumpulan siswa.'],
      ]} />
      <h3 className="sec">Tugas terbaru</h3>
      <table className="simple">
        <thead><tr><th>Judul tugas</th><th>Kelas</th><th>Terkumpul</th></tr></thead>
        <tbody>{tugas.map((t) => <tr key={t.id}><td>{t.judul}</td><td>{t.kelas.nama}</td><td>{t._count.pengumpulan} / {t.kelas._count.siswa}</td></tr>)}</tbody>
      </table>
    </>
  )
}
