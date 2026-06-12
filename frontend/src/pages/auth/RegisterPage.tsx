import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ROUTES } from '@/constants';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';

export function RegisterPage() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const { addToast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'teacher' | 'student'>('teacher');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    try {
      await register(email, password, name, role);
      addToast('Tao tai khoan thanh cong', 'success');
      navigate(role === 'teacher' ? ROUTES.DASHBOARD : ROUTES.STUDENT_DASHBOARD);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Dang ky that bai';
      addToast(message, 'error');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl shadow-slate-200">
        <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Khoi tao</p>
        <h1 className="mt-3 text-3xl font-semibold text-slate-950">Tao tai khoan</h1>
        <p className="mt-2 text-sm text-slate-600">Dang ky nhanh de bat dau su dung MVP cham bai.</p>

        <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Ho ten</label>
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-slate-400"
              placeholder="Nguyen Van A"
              required
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Email</label>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-slate-400"
              placeholder="email@school.edu.vn"
              required
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Mat khau</label>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-slate-400"
              placeholder="It nhat 6 ky tu"
              minLength={6}
              required
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Vai tro</label>
            <select
              value={role}
              onChange={(event) => setRole(event.target.value as 'teacher' | 'student')}
              className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-slate-400"
            >
              <option value="teacher">Giao vien</option>
              <option value="student">Hoc sinh</option>
            </select>
          </div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-xl bg-slate-950 px-4 py-3 font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? 'Dang tao...' : 'Dang ky'}
          </button>
        </form>

        <p className="mt-6 text-sm text-slate-600">
          Da co tai khoan?{' '}
          <Link to={ROUTES.LOGIN} className="font-medium text-slate-950 underline underline-offset-4">
            Dang nhap
          </Link>
        </p>
      </div>
    </div>
  );
}
