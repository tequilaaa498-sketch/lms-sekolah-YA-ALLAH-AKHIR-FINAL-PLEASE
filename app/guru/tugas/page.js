import Link from 'next/link'
import { db } from '@/lib/db'
import { getUser } from '@/lib/auth'
import { tambahTugas } from '@/lib/actions'
import { Hapus, tgl } from '@/components/Ui'

export default async function Page() {
  const u = await getUser()
  const [kelas, list] = await Promise.all([
    db.kelas.findMany({ orderBy: { nama: 'asc' } }),
    db.tugas.findMany({
      where: { guruId: u.id }, orderBy: { id: 'desc' },
      include: { kelas: { include: { _count: { select: { siswa: true } } } }, _count: { select: { pengumpulan: true } } },
    }),
  ])
  return (
    <>
      <h2>Tugas</h2>
      <p className="sub">Buat tugas baru dan lihat kumpulan siswa.</p>
      <form action={tambahTugas} className="form">
        <input name="judul" placeholder="Judul tugas" required />
        <select name="kelasId" required><option value="">Pilih kelas</option>{kelas.map((k) => <option key={k.id} value={k.id}>{k.nama}</option>)}</select>
        <input name="batas" type="datetime-local" required />
        <button className="btn">+ Buat tugas baru</button>
      </form>
      <table className="simple">
        <thead><tr><th>Judul</th><th>Kelas</th><th>Batas kumpul</th><th>Terkumpul</th><th></th><th></th></tr></thead>
        <tbody>{list.map((t) => (
          <tr key={t.id}><td>{t.judul}</td><td>{t.kelas.nama}</td><td>{tgl(t.batas)}</td><td>{t._count.pengumpulan} / {t.kelas._count.siswa}</td>
            <td><Link className="pill done" href={`/guru/tugas/${t.id}`}>Lihat &amp; nilai</Link></td><td><Hapus model="tugas" id={t.id} /></td></tr>
        ))}</tbody>
      </table>
    </>
  )
}
