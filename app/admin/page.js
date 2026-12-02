import { db } from '@/lib/db'
import { Stats, Tiles } from '@/components/Ui'

export default async function Page() {
  const [k, s, g, p] = await Promise.all([
    db.kelas.count(), db.user.count({ where: { role: 'SISWA' } }), db.user.count({ where: { role: 'GURU' } }),
    db.user.count({ where: { role: { in: ['KEPSEK', 'KURIKULUM'] } } }),
  ])
  return (
    <>
      <h2>Dashboard admin</h2>
      <p className="sub">Kelola data master sekolah dan akun pengguna.</p>
      <Stats items={[[k, 'Total kelas'], [s, 'Total siswa'], [g, 'Total guru'], [p, 'Akun pimpinan']]} />
      <Tiles items={[
        ['/admin/kelas', 'KS', 'Manajemen kelas & siswa', 'Tambah, hapus kelas beserta siswanya.'],
        ['/admin/guru', 'GP', 'Manajemen guru & pelajaran', 'Tambah, hapus guru dan mapel yang diampu.'],
        ['/admin/akun/kepsek', 'A', 'Akun kepsek', 'Buat dan kelola akun kepala sekolah.'],
        ['/admin/akun/kurikulum', 'KU', 'Akun kurikulum', 'Buat dan kelola akun tim kurikulum.'],
      ]} />
    </>
  )
}
