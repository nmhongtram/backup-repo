import { CheckCircle2, Minus, Plus, RotateCcw } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { ConfidenceBadge } from '@/components/ui/ConfidenceBadge'
import { Progress } from '@/components/ui/Progress'
import { Textarea } from '@/components/ui/Textarea'
import { routes } from '@/constants/routes'

export function OCRReviewPage() {
  return (
    <div className="page-shell grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-bold text-slate-950">Ảnh bài làm</h2>
            <div className="flex gap-1">
              <Button variant="secondary" className="h-9 w-9 px-0" aria-label="Thu nhỏ"><Minus className="h-4 w-4" /></Button>
              <Button variant="secondary" className="h-9 px-3">100%</Button>
              <Button variant="secondary" className="h-9 w-9 px-0" aria-label="Phóng to"><Plus className="h-4 w-4" /></Button>
              <Button variant="ghost" className="h-9 w-9 px-0" aria-label="Đặt lại zoom"><RotateCcw className="h-4 w-4" /></Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="relative min-h-[620px] rounded-2xl border border-slate-200 bg-slate-100 p-4">
            <div className="relative mx-auto min-h-[580px] max-w-xl rounded-xl bg-white p-8 font-serif text-lg leading-8 shadow-soft">
              <p className="text-sm font-semibold text-slate-600">Nguyễn Văn A - Kiểm tra 15 phút Đại số</p>
              <p className="mt-8">Câu 1a: 2x - 3 = 7 → 2x = 7 - 3 → x = 2</p>
              <p className="mt-12">Câu 1b: (x + 1)/(x - 2) = 3</p>
              <p className="mt-12">Câu 2: (a - b)² = a² + b²</p>
              <div className="absolute left-[52%] top-[34%] h-16 w-36 rounded border-2 border-amber-500 bg-amber-300/20" />
              <div className="absolute left-[18%] top-[56%] h-14 w-44 rounded border-2 border-amber-500 bg-amber-300/20" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-bold text-slate-950">Kết quả OCR</h2>
            <ConfidenceBadge value={86} />
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <Progress value={86} />
          <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            Có 2 vùng chữ viết tay chưa chắc. Giáo viên nên sửa nội dung OCR trước khi chấm điểm.
          </div>
          <Textarea className="min-h-[380px] font-mono" defaultValue={'Câu 1a: 2x - 3 = 7 → 2x = 7 - 3 → x = 2\n\nCâu 1b: (x + 1)/(x - 2) = 3\n\nCâu 2: (a - b)^2 = a^2 + b^2'} />
          <Link to={routes.teacherGrading}><Button className="w-full"><CheckCircle2 className="h-4 w-4" />Xác nhận OCR & Chấm điểm</Button></Link>
        </CardContent>
      </Card>
    </div>
  )
}
