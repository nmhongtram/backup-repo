import { Badge } from '@/components/ui/Badge'
import { Card, CardContent } from '@/components/ui/Card'

export function StudentScoreCard({ title, score, publishedAt }: { title: string; score: number; publishedAt: string }) {
  return (
    <Card>
      <CardContent>
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="font-bold text-slate-950">{title}</h3>
            <p className="mt-1 text-sm text-slate-500">Công bố ngày {publishedAt}</p>
          </div>
          <Badge tone="green">Đã công bố</Badge>
        </div>
        <p className="mt-4 text-3xl font-black text-brand-700">{score}/10</p>
      </CardContent>
    </Card>
  )
}
