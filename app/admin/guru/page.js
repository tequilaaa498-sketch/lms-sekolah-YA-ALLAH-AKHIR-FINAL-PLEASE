import Link from 'next/link'
import { db } from '@/lib/db'
import { tambahUser } from '@/lib/actions'
import { Hapus } from '@/components/Ui'

export default async function Page() {
  const guru = await db.user.findMany({ where: { role: 'GURU' }, orderBy: { nama: 'asc' } })
  return (
    <>
      <h2>Guru & pelajaran</h2>
      <p className="sub">Data guru dan mata pelajaran yang diampu.</p>
      <form action={tambahUser.bind(null, 'GURU')} className="form">
        <input name="nama" placeholder="Nama guru" required />
        <input name="email" type="email" placeholder="Email" required />
        <input name="mapel" placeholder="Mata pelajaran" required />
        <input name="password" placeholder="Password (default: password123)" />
        <button className="btn">+ Tambah guru</button>
      </form>
      <div className="overflow"><table className="simple">
        <thead><tr><th>Nama guru</th><th>Mata pelajaran</th><th>Email</th><th></th><th></th></tr></thead>
        <tbody>{guru.map((g) => <tr key={g.id}><td>{g.nama}</td><td>{g.mapel}</td><td>{g.email}</td><td><Link className="pill done" href={`/admin/user/${g.id}`}>Edit</Link></td><td><Hapus model="user" id={g.id} /></td></tr>)}</tbody>
      </table></div>
    </>
  )
}
