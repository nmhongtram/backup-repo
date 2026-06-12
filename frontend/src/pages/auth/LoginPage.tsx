import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ROUTES } from '@/constants';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';

export function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { addToast } = useToast();
  const [email, setEmail] = useState('teacher@example.com');
  const [password, setPassword] = useState('123456');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    try {
      await login(email, password);
      addToast('Dang nhap thanh cong', 'success');
      navigate(ROUTES.DASHBOARD);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Dang nhap that bai';
      addToast(message, 'error');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl shadow-slate-200">
        <p className="text-sm uppercase tracking-[0.3em] text-slate-500">GradeMind</p>
        <h1 className="mt-3 text-3xl font-semibold text-slate-950">Dang nhap</h1>
        <p className="mt-2 text-sm text-slate-600">Su dung tai khoan giao vien hoac hoc sinh de vao he thong.</p>

        <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Email</label>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-slate-400"
              placeholder="teacher@school.edu.vn"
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
              placeholder="Nhap mat khau"
              required
            />
          </div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-xl bg-slate-950 px-4 py-3 font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? 'Dang dang nhap...' : 'Dang nhap'}
          </button>
        </form>

        <p className="mt-6 text-sm text-slate-600">
          Chua co tai khoan?{' '}
          <Link to={ROUTES.REGISTER} className="font-medium text-slate-950 underline underline-offset-4">
            Dang ky
          </Link>
        </p>
      </div>
    </div>
  );
}
