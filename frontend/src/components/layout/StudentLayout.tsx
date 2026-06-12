import { BookOpen, GraduationCap, LayoutDashboard, LogOut } from 'lucide-react'
import { NavLink, Outlet } from 'react-router-dom'
import { routes } from '@/constants/routes'
import { cn } from '@/utils/cn'

export function StudentLayout() {
  return (
    <div className="min-h-screen bg-[#F7F7FF]">
      <header className="border-b border-slate-200/80 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-brand-600 to-violet-500 text-white shadow-lg shadow-brand-600/20"><GraduationCap className="h-5 w-5" /></div>
            <div>
              <p className="font-bold text-slate-950">GradeMind Student</p>
              <p className="text-xs text-slate-500">Xem điểm và phản hồi bài làm</p>
            </div>
          </div>
          <nav className="flex gap-2">
            {[
              { to: routes.studentDashboard, label: 'Dashboard', icon: LayoutDashboard },
              { to: routes.studentResult, label: 'Kết quả', icon: BookOpen },
              { to: routes.login, label: 'Đăng xuất', icon: LogOut },
            ].map((item) => (
              <NavLink key={item.label} to={item.to} className={({ isActive }) => cn('inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition', isActive ? 'bg-brand-50 text-brand-700 ring-1 ring-brand-100' : 'text-slate-600 hover:bg-slate-100')}>
                <item.icon className="h-4 w-4" />
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <Outlet />
    </div>
  )
}
