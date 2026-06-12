import { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { ROUTES } from '@/constants';
import { useAuth } from '@/hooks/useAuth';

interface LayoutProps {
  children: ReactNode;
}

function linkClass(isActive: boolean) {
  return `block rounded-lg px-4 py-2 text-sm transition ${
    isActive ? 'bg-white text-slate-950' : 'text-slate-300 hover:bg-slate-900 hover:text-white'
  }`;
}

export function TeacherLayout({ children }: LayoutProps) {
  const { logout, user } = useAuth();
  const navItems = [
    { href: ROUTES.DASHBOARD, label: 'Dashboard' },
    { href: ROUTES.CLASSES, label: 'Lop hoc' },
    { href: ROUTES.CREATE_TEST, label: 'Tao bai kiem tra' },
    { href: ROUTES.UPLOAD_SUBMISSIONS, label: 'Tai bai len' },
    { href: ROUTES.OCR_REVIEW, label: 'OCR review' },
    { href: ROUTES.GRADEBOOK, label: 'Bang diem' },
    { href: ROUTES.MISTAKE_ANALYTICS, label: 'Phan tich loi' },
    { href: ROUTES.REGRADE_QUEUE, label: 'Phuc khao' },
  ];

  return (
    <div className="min-h-screen flex">
      <aside className="w-72 bg-slate-950 p-6 text-white flex flex-col gap-8">
        <div>
          <h1 className="text-xl font-bold">GradeMind</h1>
          <p className="mt-2 text-sm text-slate-300">{user?.name}</p>
        </div>
        <nav className="space-y-2">
          {navItems.map((item) => (
            <NavLink key={item.href} to={item.href} className={({ isActive }) => linkClass(isActive)}>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <button
          type="button"
          onClick={logout}
          className="mt-auto rounded-lg border border-slate-800 px-4 py-2 text-sm text-slate-300 hover:bg-slate-900 hover:text-white"
        >
          Dang xuat
        </button>
      </aside>
      <main className="flex-1 bg-slate-100">{children}</main>
    </div>
  );
}

export function StudentLayout({ children }: LayoutProps) {
  const { logout, user } = useAuth();

  return (
    <div className="min-h-screen flex">
      <aside className="w-72 bg-slate-950 p-6 text-white flex flex-col gap-8">
        <div>
          <h1 className="text-xl font-bold">GradeMind</h1>
          <p className="mt-2 text-sm text-slate-300">{user?.name}</p>
        </div>
        <nav className="space-y-2">
          <NavLink to={ROUTES.STUDENT_DASHBOARD} className={({ isActive }) => linkClass(isActive)}>
            Bang diem
          </NavLink>
          <NavLink to={ROUTES.REGRADE_REQUEST} className={({ isActive }) => linkClass(isActive)}>
            Yeu cau phuc khao
          </NavLink>
        </nav>
        <button
          type="button"
          onClick={logout}
          className="mt-auto rounded-lg border border-slate-800 px-4 py-2 text-sm text-slate-300 hover:bg-slate-900 hover:text-white"
        >
          Dang xuat
        </button>
      </aside>
      <main className="flex-1 bg-slate-100">{children}</main>
    </div>
  );
}

export function AuthLayout({ children }: LayoutProps) {
  return <div className="min-h-screen bg-slate-100">{children}</div>;
}
