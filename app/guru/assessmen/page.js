import { db } from '@/lib/db'
import { getUser } from '@/lib/auth'
import { tambahAsesmen } from '@/lib/actions'
import { Hapus } from '@/components/Ui'

export default async function Page() {
  const u = await getUser()
  const [kelas, list] = await Promise.all([
    db.kelas.findMany({ orderBy: { nama: 'asc' } }),
    db.asesmen.findMany({
      where: { guruId: u.id }, orderBy: { id: 'desc' },
      include: { kelas: { include: { _count: { select: { siswa: true } } } }, _count: { select: { percobaan: true, soal: true } } },
    }),
  ])
  return (
    <>
      <h2>Assessmen</h2>
      <p className="sub">Kuis dan ujian pilihan ganda — dinilai otomatis saat siswa selesai.</p>
      <form action={tambahAsesmen} className="form col">
        <input name="judul" placeholder="Judul, mis. Kuis Aljabar Bab 3" required />
        <select name="tipe"><option value="KUIS">Kuis</option><option value="UJIAN">Ujian</option></select>
        <select name="kelasId" required><option value="">Pilih kelas</option>{kelas.map((k) => <option key={k.id} value={k.id}>{k.nama}</option>)}</select>
        <textarea name="soal" required placeholder={'Satu soal per baris:\npertanyaan | opsi A | opsi B | opsi C | kunci\nBerapa x pada 2x + 4 = 10? | 2 | 3 | 4 | B'} />
        <button className="btn">+ Buat assessmen</button>
      </form>
      <table className="simple">
        <thead><tr><th>Judul</th><th>Tipe</th><th>Kelas</th><th>Soal</th><th>Sudah dikerjakan</th><th></th></tr></thead>
        <tbody>{list.map((a) => (
          <tr key={a.id}><td>{a.judul}</td><td>{a.tipe === 'KUIS' ? 'Kuis' : 'Ujian'}</td><td>{a.kelas.nama}</td><td>{a._count.soal}</td>
            <td>{a._count.percobaan} / {a.kelas._count.siswa}</td><td><Hapus model="asesmen" id={a.id} /></td></tr>
        ))}</tbody>
      </table>
    </>
  )
}
