import { ArrowRight, CalendarDays, CheckCircle2, FileText, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { PageHeader } from '@/components/ui/PageHeader'
import { Textarea } from '@/components/ui/Textarea'
import { RubricInputTabs } from '@/components/rubric/RubricInputTabs'
import { RubricPreviewTable } from '@/components/rubric/RubricPreviewTable'
import { routes } from '@/constants/routes'
import { classes, rubricItems } from '@/data/mockData'
import { cn } from '@/utils/cn'

const steps = ['General info', 'Problem & Rubric', 'Upload submissions']

export function CreateTestPage() {
  return (
    <div className="page-shell space-y-6">
      <PageHeader
        title="Tạo bài kiểm tra"
        subtitle="Thiết lập đề, lời giải mẫu và tiêu chí chấm trước khi tải bài làm."
      />

      <Card>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            {steps.map((step, index) => (
              <div key={step} className="relative">
                {index < steps.length - 1 ? <div className="absolute left-10 top-5 hidden h-px w-[calc(100%-1.5rem)] bg-slate-200 md:block" /> : null}
                <div className="relative flex items-center gap-3">
                  <div className={cn('grid h-10 w-10 place-items-center rounded-2xl font-black', index <= 1 ? 'bg-brand-600 text-white shadow-lg shadow-brand-600/20' : 'bg-slate-100 text-slate-500')}>
                    {index < 1 ? <CheckCircle2 className="h-5 w-5" /> : index + 1}
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-slate-400">Bước {index + 1}</p>
                    <p className="font-bold text-slate-950">{step}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><h2 className="font-bold text-slate-950">Thông tin chung</h2></CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <label className="text-sm font-semibold text-slate-700">Tên bài kiểm tra<Input className="mt-2" defaultValue="Kiểm tra 15 phút Đại số" /></label>
          <label className="text-sm font-semibold text-slate-700">Lớp<select className="mt-2 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100">{classes.map((item) => <option key={item.id}>{item.name}</option>)}</select></label>
          <label className="text-sm font-semibold text-slate-700">Ngày kiểm tra<div className="relative mt-2"><CalendarDays className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><Input className="pl-9" type="date" defaultValue="2026-06-12" /></div></label>
          <label className="text-sm font-semibold text-slate-700">Tổng điểm<Input className="mt-2" type="number" defaultValue={10} /></label>
        </CardContent>
      </Card>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader><h2 className="flex items-center gap-2 font-bold text-slate-950"><FileText className="h-4 w-4 text-brand-600" />Đề bài</h2></CardHeader>
          <CardContent><Textarea className="min-h-[220px]" placeholder="Nhập đề bài kiểm tra..." defaultValue={'Câu 1: Giải phương trình và nêu điều kiện xác định.\nCâu 2: Rút gọn biểu thức sử dụng hằng đẳng thức đáng nhớ.'} /></CardContent>
        </Card>
        <Card>
          <CardHeader><h2 className="font-bold text-slate-950">Lời giải mẫu</h2></CardHeader>
          <CardContent><Textarea className="min-h-[220px]" placeholder="Nhập lời giải mẫu hoặc các bước giải chính..." defaultValue={'Câu 1a: Chuyển vế đúng, đổi dấu đúng, kết luận nghiệm.\nCâu 1b: Đặt điều kiện xác định trước khi biến đổi.'} /></CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-bold text-slate-950">Tiêu chí chấm điểm</h2>
              <p className="mt-1 text-sm text-slate-500">Tải file thang điểm hoặc nhập thủ công để tạo bảng rubric.</p>
            </div>
            <Badge tone="green">Khớp tổng điểm</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <RubricInputTabs />
          <RubricPreviewTable items={rubricItems} />
          <div className="flex flex-col gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
            <Link to={routes.teacherDashboard}><Button variant="secondary"><X className="h-4 w-4" />Hủy</Button></Link>
            <Link to={routes.teacherUpload}><Button>Tiếp tục tải bài làm<ArrowRight className="h-4 w-4" /></Button></Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
