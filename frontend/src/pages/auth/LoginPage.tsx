import { Mail, Lock, Chrome } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { routes } from '@/constants/routes'

export function LoginPage() {
  return (
    <main className="grid min-h-screen bg-gradient-to-br from-brand-50 via-white to-violet-50 lg:grid-cols-[1fr_0.9fr]">
      <section className="flex items-center justify-center px-6 py-12">
        <Card className="w-full max-w-md">
          <CardContent className="p-8">
            <div className="mb-8">
              <div className="grid h-12 w-12 place-items-center rounded-lg bg-gradient-to-br from-brand-600 to-violet-500 text-xl font-black text-white">G</div>
              <h1 className="mt-4 text-2xl font-black text-slate-950">Đăng nhập GradeMind</h1>
              <p className="mt-2 text-sm text-slate-500">Dành cho giáo viên và học sinh theo dõi bài kiểm tra Toán.</p>
            </div>
            <div className="space-y-4">
              <label className="block text-sm font-semibold text-slate-700">Email<Input className="mt-2" type="email" placeholder="giaovien@school.edu.vn" /></label>
              <label className="block text-sm font-semibold text-slate-700">Mật khẩu<Input className="mt-2" type="password" placeholder="••••••••" /></label>
              <Button className="w-full" onClick={() => { window.location.href = routes.teacherDashboard }}><Mail className="h-4 w-4" />Đăng nhập</Button>
              <Button variant="secondary" className="w-full"><Chrome className="h-4 w-4" />Đăng nhập bằng Google</Button>
            </div>
            <p className="mt-6 text-center text-sm text-slate-500">Chưa có tài khoản? <Link className="font-semibold text-brand-700" to={routes.register}>Đăng ký</Link></p>
          </CardContent>
        </Card>
      </section>
      <section className="hidden items-center justify-center bg-brand-600 p-12 text-white lg:flex">
        <div className="max-w-lg">
          <Lock className="h-12 w-12 text-brand-100" />
          <h2 className="mt-6 text-4xl font-black">Chấm bài viết tay có kiểm soát</h2>
          <p className="mt-4 text-lg text-brand-100">OCR, gợi ý điểm, annotation lỗi sai và bước duyệt cuối cùng cho giáo viên phổ thông.</p>
        </div>
      </section>
    </main>
  )
}
