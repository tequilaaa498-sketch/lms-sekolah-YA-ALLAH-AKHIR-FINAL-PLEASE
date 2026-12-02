import { notFound } from 'next/navigation'
import { db } from '@/lib/db'
import { getUser } from '@/lib/auth'
import { nilaiTugas } from '@/lib/actions'
import { tgl } from '@/components/Ui'

export default async function Page({ params }) {
  const { id } = await params
  const u = await getUser()
  const t = await db.tugas.findUnique({ where: { id: Number(id) }, include: { kelas: { include: { siswa: { orderBy: { nama: 'asc' } } } }, pengumpulan: true } })
  if (!t || t.guruId !== u.id) notFound()
  return (
    <>
      <h2>{t.judul}</h2>
      <p className="sub">{t.kelas.nama} — batas kumpul {tgl(t.batas)}</p>
      <table className="simple">
        <thead><tr><th>Siswa</th><th>Kumpulan</th><th>Waktu kumpul</th><th>Nilai</th></tr></thead>
        <tbody>{t.kelas.siswa.map((s) => {
          const p = t.pengumpulan.find((x) => x.siswaId === s.id)
          return (
            <tr key={s.id}><td>{s.nama}</td>
              <td>{p ? <>{p.file && <a className="pill done" href={p.file} target="_blank">PDF</a>} {p.link && <a className="pill done" href={p.link} target="_blank">Link</a>}</> : 'Belum kumpul'}</td>
              <td>{p ? tgl(p.waktu) : '—'}</td>
              <td>{p ? (
                <form action={nilaiTugas.bind(null, p.id)} className="inline">
                  <input name="nilai" type="number" min="0" max="100" step="0.1" defaultValue={p.nilai ?? ''} />
                  <button className="pill">Simpan</button>
                </form>) : '—'}</td></tr>
          )
        })}</tbody>
      </table>
    </>
  )
}
