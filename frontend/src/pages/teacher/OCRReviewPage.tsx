import { CheckCircle2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { Progress } from '@/components/ui/Progress'
import { Textarea } from '@/components/ui/Textarea'
import { routes } from '@/constants/routes'

export function OCRReviewPage() {
  return (
    <div className="page-shell grid gap-6 xl:grid-cols-2">
      <Card><CardHeader><h2 className="font-bold">Ảnh gốc</h2></CardHeader><CardContent><div className="relative min-h-[620px] rounded-lg bg-white p-8 font-serif text-lg leading-8 shadow-inner"><p>Câu 1a: 2x - 3 = 7 → 2x = 7 - 3 → x = 2</p><p className="mt-12 bg-amber-100 p-2">Câu 1b: (x + 1)/(x - 2) = 3</p><p className="mt-12">Câu 2: (a - b)² = a² + b²</p></div></CardContent></Card>
      <Card>
        <CardHeader><div className="flex items-center justify-between"><h2 className="font-bold">Kết quả OCR</h2><Badge tone="yellow">Confidence 86%</Badge></div></CardHeader>
        <CardContent className="space-y-4">
          <Progress value={86} />
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">Có 2 vùng chữ viết tay AI chưa chắc. Giáo viên nên sửa trước khi chấm điểm.</div>
          <Textarea className="min-h-[380px]" defaultValue={'Câu 1a: 2x - 3 = 7 → 2x = 7 - 3 → x = 2\n\nCâu 1b: (x + 1)/(x - 2) = 3\n\nCâu 2: (a - b)^2 = a^2 + b^2'} />
          <Link to={routes.teacherGrading}><Button className="w-full"><CheckCircle2 className="h-4 w-4" />Xác nhận OCR & Chấm điểm</Button></Link>
        </CardContent>
      </Card>
    </div>
  )
}
