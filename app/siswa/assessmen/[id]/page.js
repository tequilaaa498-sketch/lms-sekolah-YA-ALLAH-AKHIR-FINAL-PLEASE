import { notFound, redirect } from 'next/navigation'
import { db } from '@/lib/db'
import { getUser } from '@/lib/auth'
import { kerjakan } from '@/lib/actions'

export default async function Page({ params }) {
  const { id } = await params
  const u = await getUser()
  const a = await db.asesmen.findUnique({ where: { id: Number(id) }, include: { soal: { orderBy: { id: 'asc' } }, percobaan: { where: { siswaId: u.id } } } })
  if (!a || a.kelasId !== u.kelasId) notFound()
  if (a.percobaan.length) redirect('/siswa/assessmen')
  return (
    <>
      <h2>{a.judul}</h2>
      <p className="sub">{a.soal.length} soal — pilihan ganda. Jawaban dikirim sekali dan dinilai otomatis.</p>
      <form action={kerjakan.bind(null, a.id)}>
        {a.soal.map((q, i) => (
          <div className="qbox" key={q.id}>
            <p style={{ fontWeight: 600, margin: '0 0 6px' }}>{i + 1}. {q.teks}</p>
            {q.opsi.map((o, j) => <label key={j}><input type="radio" name={'q' + q.id} value={j} />{String.fromCharCode(65 + j)}. {o}</label>)}
          </div>
        ))}
        <button className="btn">Kirim jawaban</button>
      </form>
    </>
  )
}
