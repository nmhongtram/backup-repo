import { Wand2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { PageHeader } from '@/components/ui/PageHeader'
import { Progress } from '@/components/ui/Progress'
import { commonMistakes } from '@/data/mockData'

const examples = ['2x = 7 - 3', 'x = 2 chưa loại', '(a-b)^2 = a^2 + b^2', 'MSC = x - 2']

export function MistakeAnalyticsPage() {
  return (
    <div className="page-shell space-y-6">
      <PageHeader
        title="Phân tích lỗi phổ biến - Lớp 10A1"
        subtitle="Ưu tiên các lỗi ảnh hưởng nhiều đến điểm và nên ôn lại trong tiết tới."
        actions={<Button><Wand2 className="h-4 w-4" />Tạo bài tập khắc phục lỗi</Button>}
      />
      <div className="grid gap-6 xl:grid-cols-[1.4fr_0.8fr]">
        <Card>
          <CardHeader><h2 className="font-bold text-slate-950">Top 5 Common Mistakes</h2></CardHeader>
          <CardContent className="space-y-4">
            {commonMistakes.map((item, index) => (
              <div key={item.name} className="rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-brand-200 hover:shadow-soft">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex gap-3">
                    <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-50 font-black text-brand-700">{index + 1}</div>
                    <div>
                      <h3 className="font-bold text-slate-950">{item.name}</h3>
                      <p className="mt-1 text-sm text-slate-500">{item.recommendation}</p>
                      <code className="mt-3 inline-block rounded-lg bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700">{examples[index] ?? 'ví dụ lỗi'}</code>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-black text-brand-700">{item.percent}%</p>
                    <p className="text-xs text-slate-500">{Math.round(item.percent * 0.42)} học sinh</p>
                  </div>
                </div>
                <div className="mt-4"><Progress value={item.percent} /></div>
              </div>
            ))}
          </CardContent>
        </Card>
        <div className="space-y-6">
          <Card>
            <CardHeader><h2 className="font-bold text-slate-950">Chủ đề ảnh hưởng</h2></CardHeader>
            <CardContent className="space-y-4">
              {commonMistakes.map((item) => (
                <div key={item.topic}>
                  <div className="mb-2 flex justify-between text-sm"><span className="font-semibold text-slate-700">{item.topic}</span><span>{item.percent}%</span></div>
                  <Progress value={item.percent} />
                </div>
              ))}
            </CardContent>
          </Card>
          <Card className="border-violet-100 bg-violet-50">
            <CardContent>
              <h2 className="font-bold text-violet-950">Kiến nghị ôn tập</h2>
              <p className="mt-2 text-sm text-violet-800">Dành 12 phút đầu tiết để chữa lỗi chuyển vế và điều kiện xác định, sau đó giao bài tập ngắn theo nhóm lỗi.</p>
              <Button className="mt-5" variant="outline">Tạo kế hoạch ôn tập</Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
