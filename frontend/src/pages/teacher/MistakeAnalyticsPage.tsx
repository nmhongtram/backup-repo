import { Wand2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { Progress } from '@/components/ui/Progress'
import { commonMistakes } from '@/data/mockData'

export function MistakeAnalyticsPage() {
  return (
    <div className="page-shell space-y-6">
      <Card><CardHeader><h2 className="font-bold">Top 5 lỗi phổ biến</h2></CardHeader><CardContent className="space-y-5">
        {commonMistakes.map((item) => <div key={item.name} className="rounded-lg border border-slate-200 p-4"><div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"><div><h3 className="font-bold text-slate-950">{item.name}</h3><p className="text-sm text-slate-500">Chủ đề ảnh hưởng: {item.topic}</p></div><strong className="text-brand-700">{item.percent}% học sinh</strong></div><div className="mt-3"><Progress value={item.percent} /></div><p className="mt-3 text-sm text-slate-600">Kiến nghị: {item.recommendation}</p></div>)}
      </CardContent></Card>
      <Button><Wand2 className="h-4 w-4" />Tạo bài tập khắc phục lỗi</Button>
    </div>
  )
}
