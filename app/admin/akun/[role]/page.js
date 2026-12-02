import { notFound } from 'next/navigation'
import Link from 'next/link'
import { db } from '@/lib/db'
import { tambahUser } from '@/lib/actions'
import { Hapus } from '@/components/Ui'

export default async function Page({ params }) {
  const { role: r } = await params
  const role = { kepsek: 'KEPSEK', kurikulum: 'KURIKULUM' }[r]
  if (!role) notFound()
  const akun = await db.user.findMany({ where: { role }, orderBy: { nama: 'asc' } })
  return (
    <>
      <h2>Akun {r}</h2>
      <p className="sub">Akun {r} bersifat read-only: hanya melihat aktivitas guru dan mengunduh nilai.</p>
      <form action={tambahUser.bind(null, role)} className="form">
        <input name="nama" placeholder="Nama" required />
        <input name="email" type="email" placeholder="Email" required />
        <input name="password" placeholder="Password (default: password123)" />
        <button className="btn">+ Tambah akun</button>
      </form>
      <div className="overflow"><table className="simple">
        <thead><tr><th>Nama</th><th>Email</th><th></th><th></th></tr></thead>
        <tbody>{akun.map((a) => <tr key={a.id}><td>{a.nama}</td><td>{a.email}</td><td><Link className="pill done" href={`/admin/user/${a.id}`}>Edit</Link></td><td><Hapus model="user" id={a.id} /></td></tr>)}</tbody>
      </table></div>
    </>
  )
}
