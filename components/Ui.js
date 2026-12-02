import Link from 'next/link'
import { hapus } from '@/lib/actions'

export function Hapus({ model, id }) {
  return <form action={hapus.bind(null, model, id)}><button className="pill">Hapus</button></form>
}
export function Stats({ items }) {
  return (
    <div className="stat-strip">
      {items.map(([n, l]) => <div className="stat-chip" key={l}><div className="ring">{n}</div><div className="l">{l}</div></div>)}
    </div>
  )
}
export function Tiles({ items }) {
  return (
    <div className="tile-grid">
      {items.map(([href, kode, judul, desk]) => (
        <Link href={href} className="tile" key={href}>
          <div className="icon">{kode}</div><h3>{judul}</h3><p>{desk}</p>
        </Link>
      ))}
    </div>
  )
}
export const tgl = (d) => new Date(d).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })
