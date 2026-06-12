import { BarChart3, BookOpenCheck, ClipboardList, Home, Plus, RefreshCw, School, Settings } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { routes } from '@/constants/routes'
import { cn } from '@/utils/cn'

const items = [
  { label: 'Dashboard', to: routes.teacherDashboard, icon: Home },
  { label: 'Classes', to: routes.teacherClasses, icon: School },
  { label: 'Tests', to: routes.teacherNewTest, icon: ClipboardList },
  { label: 'Gradebook', to: routes.teacherGradebook, icon: BookOpenCheck },
  { label: 'Mistake Analytics', to: routes.teacherAnalytics, icon: BarChart3 },
  { label: 'Regrade Requests', to: routes.teacherRegrade, icon: RefreshCw },
  { label: 'Cài đặt', to: '#', icon: Settings },
]

export function TeacherSidebar() {
  return (
    <aside className="hidden w-[280px] shrink-0 border-r border-slate-200/80 bg-white/95 shadow-sm backdrop-blur lg:fixed lg:inset-y-0 lg:flex lg:flex-col">
      <div className="flex h-20 items-center gap-3 border-b border-slate-100 px-6">
        <div className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-brand-600 to-violet-500 font-black text-white shadow-lg shadow-brand-600/20">G</div>
        <div>
          <p className="text-lg font-black tracking-tight text-slate-950">GradeMind</p>
          <p className="text-xs text-slate-500">Trợ lý chấm Toán</p>
        </div>
      </div>
      <div className="px-4 py-5">
        <NavLink to={routes.teacherNewTest}>
          <Button className="w-full justify-center"><Plus className="h-4 w-4" />Tạo bài kiểm tra</Button>
        </NavLink>
      </div>
      <nav className="flex-1 space-y-1 px-4 pb-5">
        {items.map((item) => (
          <NavLink key={item.label} to={item.to} className={({ isActive }) => cn('flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all', isActive ? 'bg-brand-50 text-brand-700 shadow-sm ring-1 ring-brand-100' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-950')}>
            <item.icon className="h-4 w-4" />
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="m-4 rounded-2xl border border-violet-100 bg-violet-50 p-4 text-sm text-violet-900">
        <p className="font-bold">Demo mode</p>
        <p className="mt-1 text-violet-700">Đang dùng mock data, chưa nối backend thật.</p>
      </div>
    </aside>
  )
}
