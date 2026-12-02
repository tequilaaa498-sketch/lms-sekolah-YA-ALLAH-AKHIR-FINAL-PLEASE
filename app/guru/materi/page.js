import { db } from '@/lib/db'
import { getUser } from '@/lib/auth'
import { tambahMateri } from '@/lib/actions'
import { Hapus } from '@/components/Ui'

export default async function Page() {
  const u = await getUser()
  const [kelas, materi] = await Promise.all([
    db.kelas.findMany({ orderBy: { nama: 'asc' } }),
    db.materi.findMany({ where: { guruId: u.id }, include: { kelas: true }, orderBy: { id: 'desc' } }),
  ])
  return (
    <>
      <h2>Upload materi</h2>
      <p className="sub">Materi bisa berupa file PDF (maks. 10 MB) atau tautan.</p>
      <form action={tambahMateri} className="form col">
        <input name="judul" placeholder="Judul materi, mis. Bab 3 - Persamaan Kuadrat" required />
        <select name="kelasId" required><option value="">Pilih kelas</option>{kelas.map((k) => <option key={k.id} value={k.id}>{k.nama}</option>)}</select>
        <select name="tipe"><option value="PDF">Tipe: PDF</option><option value="LINK">Tipe: Link</option></select>
        <input name="file" type="file" accept="application/pdf" />
        <input name="link" placeholder="…atau tempel URL (jika tipe Link)" />
        <button className="btn">Simpan materi</button>
      </form>
      <table className="simple">
        <thead><tr><th>Judul</th><th>Kelas</th><th>Tipe</th><th></th><th></th></tr></thead>
        <tbody>{materi.map((m) => (
          <tr key={m.id}><td>{m.judul}</td><td>{m.kelas.nama}</td><td>{m.tipe}</td>
            <td><a className="pill done" href={m.url} target="_blank">Buka</a></td><td><Hapus model="materi" id={m.id} /></td></tr>
        ))}</tbody>
      </table>
    </>
  )
}
