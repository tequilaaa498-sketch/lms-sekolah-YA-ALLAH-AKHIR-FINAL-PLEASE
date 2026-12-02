'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function Tabs({ tabs }) {
  const p = usePathname()
  return (
    <div className="tabs">
      {tabs.map(([href, label]) => {
        const on = p === href || (href.split('/').length > 2 && p.startsWith(href + '/'))
        return <Link key={href} href={href} className={'tab' + (on ? ' active' : '')}>{label}</Link>
      })}
    </div>
  )
}
