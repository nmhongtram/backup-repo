import { Check, Edit3, Flag } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import type { GradingItem } from '@/types/grading'
import { cn } from '@/utils/cn'
import { FeedbackEditor } from './FeedbackEditor'

export function RubricItemCard({ item, active }: { item: GradingItem; active?: boolean }) {
  return (
    <div className={cn('rounded-lg border bg-white p-4', active ? 'border-brand-400 ring-4 ring-brand-100' : 'border-slate-200')}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-bold text-slate-950">{item.question}</h3>
          <p className="mt-1 text-sm text-slate-500">AI gợi ý {item.aiScore}/{item.maxScore} điểm</p>
        </div>
        <Badge tone={item.confidence >= 90 ? 'green' : item.confidence >= 70 ? 'yellow' : 'red'}>{item.confidence}%</Badge>
      </div>
      <div className="mt-3 grid grid-cols-[1fr_auto] gap-3">
        <Input type="number" step="0.25" defaultValue={item.teacherScore} aria-label="Điểm giáo viên sửa" />
        <span className="self-center text-sm text-slate-500">/ {item.maxScore}</span>
      </div>
      <div className="mt-3"><FeedbackEditor value={item.feedback} /></div>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button className="h-9"><Check className="h-4 w-4" />Duyệt</Button>
        <Button variant="secondary" className="h-9"><Edit3 className="h-4 w-4" />Chỉnh sửa</Button>
        <Button variant="ghost" className="h-9"><Flag className="h-4 w-4" />Cần xem lại</Button>
      </div>
    </div>
  )
}
