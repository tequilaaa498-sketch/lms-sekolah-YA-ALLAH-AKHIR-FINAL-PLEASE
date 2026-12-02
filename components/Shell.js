import Tabs from './Tabs'
import { MENU, LABEL } from '@/lib/menu'
import { logout } from '@/lib/actions'

export default function Shell({ user, children }) {
  return (
    <div className="wrap">
      <div className="topbar">
        <span className="brandline">LMS Sekolah</span>
        <span className="right">
          <span className="role-tag">{LABEL[user.role]} · {user.nama}</span>
          <form action={logout}><button className="out">Keluar</button></form>
        </span>
      </div>
      <Tabs tabs={MENU[user.role]} />
      <div className="main">{children}</div>
    </div>
  )
}
