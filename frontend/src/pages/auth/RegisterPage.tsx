import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { routes } from '@/constants/routes'

export function RegisterPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-brand-50 via-white to-violet-50 px-4">
      <Card className="w-full max-w-lg">
        <CardContent className="p-8">
          <h1 className="text-2xl font-black text-slate-950">Tạo tài khoản GradeMind</h1>
          <p className="mt-2 text-sm text-slate-500">Thiết lập lớp học đầu tiên sau khi đăng ký.</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-semibold text-slate-700">Họ tên<Input className="mt-2" placeholder="Cô Mai Anh" /></label>
            <label className="text-sm font-semibold text-slate-700">Vai trò<select className="mt-2 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"><option>Giáo viên</option><option>Học sinh</option></select></label>
            <label className="text-sm font-semibold text-slate-700 sm:col-span-2">Email<Input className="mt-2" type="email" placeholder="email@school.edu.vn" /></label>
            <label className="text-sm font-semibold text-slate-700 sm:col-span-2">Mật khẩu<Input className="mt-2" type="password" /></label>
          </div>
          <Button className="mt-6 w-full">Đăng ký</Button>
          <p className="mt-6 text-center text-sm text-slate-500">Đã có tài khoản? <Link className="font-semibold text-brand-700" to={routes.login}>Đăng nhập</Link></p>
        </CardContent>
      </Card>
    </main>
  )
}
