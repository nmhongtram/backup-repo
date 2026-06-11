import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { RubricInputTabs } from '@/components/rubric/RubricInputTabs'
import { RubricPreviewTable } from '@/components/rubric/RubricPreviewTable'
import { routes } from '@/constants/routes'
import { rubricItems } from '@/data/mockData'

export function CreateTestPage() {
  const steps = ['Thông tin chung', 'Đề bài & Tiêu chí', 'Tải bài làm']
  return (
    <div className="page-shell space-y-6">
      <div className="grid gap-3 sm:grid-cols-3">{steps.map((step, index) => <div key={step} className={`rounded-lg border p-4 ${index === 1 ? 'border-brand-300 bg-brand-50' : 'border-slate-200 bg-white'}`}><p className="text-xs font-bold text-slate-500">Bước {index + 1}</p><p className="font-bold text-slate-950">{step}</p></div>)}</div>
      <Card>
        <CardHeader><h2 className="font-bold text-slate-950">Thông tin chung</h2></CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2"><Input placeholder="Kiểm tra 15 phút Đại số" /><Input placeholder="Lớp 10A1" /></CardContent>
      </Card>
      <Card>
        <CardHeader><h2 className="font-bold text-slate-950">Đề bài & Tiêu chí chấm điểm</h2></CardHeader>
        <CardContent className="space-y-5">
          <Textarea placeholder="Nhập đề bài kiểm tra..." />
          <Textarea placeholder="Nhập lời giải mẫu hoặc các bước giải chính..." />
          <RubricInputTabs />
          <RubricPreviewTable items={rubricItems} />
          <div className="flex justify-end"><Link to={routes.teacherUpload}><Button>Tiếp tục tải bài làm<ArrowRight className="h-4 w-4" /></Button></Link></div>
        </CardContent>
      </Card>
    </div>
  )
}
