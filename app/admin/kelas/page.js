import Link from 'next/link'
import { db } from '@/lib/db'
import { tambahKelas, tambahUser } from '@/lib/actions'
import { Hapus } from '@/components/Ui'

export default async function Page() {
  const [kelas, guru, siswa] = await Promise.all([
    db.kelas.findMany({ include: { wali: true, _count: { select: { siswa: true } } }, orderBy: { nama: 'asc' } }),
    db.user.findMany({ where: { role: 'GURU' }, orderBy: { nama: 'asc' } }),
    db.user.findMany({ where: { role: 'SISWA' }, include: { kelas: true }, orderBy: { nama: 'asc' } }),
  ])
  return (
    <>
      <h2>Kelas & siswa</h2>
      <p className="sub">Data kelas dan siswa yang terdaftar.</p>
      <form action={tambahKelas} className="form">
        <input name="nama" placeholder="Nama kelas, mis. X PPLG 1" required />
        <input name="jurusan" placeholder="Jurusan" required />
        <input name="deskripsi" placeholder="Deskripsi (opsional)" />
        <select name="waliId"><option value="">Wali kelas (opsional)</option>{guru.map((g) => <option key={g.id} value={g.id}>{g.nama}</option>)}</select>
        <button className="btn">+ Tambah kelas</button>
      </form>
      <div className="overflow"><table className="simple">
        <thead><tr><th>Kelas</th><th>Jurusan</th><th>Wali kelas</th><th>Jumlah siswa</th><th></th><th></th></tr></thead>
        <tbody>{kelas.map((k) => (
          <tr key={k.id}><td>{k.nama}</td><td>{k.jurusan}</td><td>{k.wali?.nama || '—'}</td><td>{k._count.siswa}</td><td><Link className="pill done" href={`/admin/kelas/${k.id}`}>Detail</Link></td><td><Hapus model="kelas" id={k.id} /></td></tr>
        ))}</tbody>
      </table></div>

      <h3 className="sec">Tambah siswa</h3>
      <form action={tambahUser.bind(null, 'SISWA')} className="form">
        <input name="nama" placeholder="Nama siswa" required />
        <input name="email" type="email" placeholder="Email" required />
        <input name="password" placeholder="Password (default: password123)" />
        <select name="kelasId" required><option value="">Pilih kelas</option>{kelas.map((k) => <option key={k.id} value={k.id}>{k.nama}</option>)}</select>
        <button className="btn">+ Tambah siswa</button>
      </form>
      <div className="overflow"><table className="simple">
        <thead><tr><th>Nama</th><th>Email</th><th>Kelas</th><th></th><th></th></tr></thead>
        <tbody>{siswa.map((s) => (
          <tr key={s.id}><td>{s.nama}</td><td>{s.email}</td><td>{s.kelas?.nama || '—'}</td><td><Link className="pill done" href={`/admin/user/${s.id}`}>Edit</Link></td><td><Hapus model="user" id={s.id} /></td></tr>
        ))}</tbody>
      </table></div>
    </>
  )
}
