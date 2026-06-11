import { BarChart3, BookOpenCheck, ClipboardList, Home, RefreshCw, School, Settings } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { routes } from '@/constants/routes'
import { cn } from '@/utils/cn'

const items = [
  { label: 'Tổng quan', to: routes.teacherDashboard, icon: Home },
  { label: 'Lớp học', to: routes.teacherClasses, icon: School },
  { label: 'Bài kiểm tra', to: routes.teacherNewTest, icon: ClipboardList },
  { label: 'Sổ điểm', to: routes.teacherGradebook, icon: BookOpenCheck },
  { label: 'Phân tích lỗi', to: routes.teacherAnalytics, icon: BarChart3 },
  { label: 'Phúc khảo', to: routes.teacherRegrade, icon: RefreshCw },
  { label: 'Cài đặt', to: '#', icon: Settings },
]

export function TeacherSidebar() {
  return (
    <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white lg:fixed lg:inset-y-0 lg:flex lg:flex-col">
      <div className="flex h-16 items-center gap-3 border-b border-slate-100 px-6">
        <div className="grid h-10 w-10 place-items-center rounded-lg bg-gradient-to-br from-brand-600 to-violet-500 font-black text-white">G</div>
        <div>
          <p className="font-bold text-slate-950">GradeMind</p>
          <p className="text-xs text-slate-500">Trợ lý chấm Toán</p>
        </div>
      </div>
      <nav className="flex-1 space-y-1 px-3 py-5">
        {items.map((item) => (
          <NavLink key={item.label} to={item.to} className={({ isActive }) => cn('flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold', isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-50')}>
            <item.icon className="h-4 w-4" />
            {item.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}
