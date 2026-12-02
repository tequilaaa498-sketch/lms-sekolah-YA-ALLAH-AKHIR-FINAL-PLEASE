import { db } from '@/lib/db'
import { getUser } from '@/lib/auth'
import { kumpulTugas } from '@/lib/actions'
import { tgl } from '@/components/Ui'

export default async function Page() {
  const u = await getUser()
  const list = await db.tugas.findMany({
    where: { kelasId: u.kelasId ?? -1 }, orderBy: { batas: 'desc' },
    include: { guru: true, pengumpulan: { where: { siswaId: u.id } } },
  })
  return (
    <>
      <h2>Tugas & projek</h2>
      <p className="sub">Kumpulkan lewat upload PDF dan/atau tautan. Kamu bisa mengumpulkan ulang sebelum batas waktu.</p>
      {list.map((t) => {
        const p = t.pengumpulan[0]
        const lewat = new Date() > t.batas
        return (
          <div className="card" key={t.id}>
            <h3 style={{ margin: '0 0 4px' }}>{t.judul}</h3>
            <p className="sub" style={{ margin: '0 0 12px' }}>{t.guru.mapel} · batas kumpul {tgl(t.batas)}{lewat && ' (sudah lewat)'}</p>
            {p && <p style={{ fontSize: 13 }}><span className="pill done">Terkumpul {tgl(p.waktu)}</span> {p.nilai != null ? <span className="pill done">Nilai: {p.nilai}</span> : <span className="pill">Belum dinilai</span>}</p>}
            {!lewat && (
              <form action={kumpulTugas.bind(null, t.id)} className="form" style={{ marginBottom: 0 }}>
                <input name="file" type="file" accept="application/pdf" />
                <input name="link" placeholder="Atau tempel link (opsional)" />
                <button className="btn">{p ? 'Kumpulkan ulang' : 'Kumpulkan tugas'}</button>
              </form>
            )}
          </div>
        )
      })}
    </>
  )
}
