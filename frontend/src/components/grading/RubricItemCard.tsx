import { Check, Edit3, Flag, Minus, Plus } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { ConfidenceBadge } from '@/components/ui/ConfidenceBadge'
import { Input } from '@/components/ui/Input'
import type { GradingItem } from '@/types/grading'
import { cn } from '@/utils/cn'
import { FeedbackEditor } from './FeedbackEditor'

export function RubricItemCard({ item, active }: { item: GradingItem; active?: boolean }) {
  const lowConfidence = item.confidence < 80
  const needsReview = item.status === 'needs_review'
  return (
    <div className={cn('rounded-2xl border bg-white p-4 transition-all', active ? 'border-brand-400 shadow-lg shadow-brand-600/10 ring-4 ring-brand-100' : lowConfidence ? 'border-amber-200 bg-amber-50/50' : needsReview ? 'border-rose-200 bg-rose-50/40' : 'border-slate-200 hover:border-brand-200 hover:shadow-soft')}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-bold text-slate-950">{item.question}</h3>
          <p className="mt-1 text-sm text-slate-500">AI gợi ý <span className="font-bold text-slate-900">{item.aiScore}/{item.maxScore}</span> điểm</p>
        </div>
        <ConfidenceBadge value={item.confidence} />
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {lowConfidence ? <Badge tone="yellow">Độ tin cậy thấp</Badge> : null}
        {needsReview ? <Badge tone="red">Cần giáo viên xem</Badge> : null}
      </div>
      <div className="mt-4">
        <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-400">Điểm giáo viên</p>
        <div className="grid grid-cols-[auto_1fr_auto_auto] gap-2">
          <Button variant="secondary" className="h-10 w-10 px-0" aria-label="Giảm điểm"><Minus className="h-4 w-4" /></Button>
          <Input type="number" step="0.25" defaultValue={item.teacherScore} aria-label="Điểm giáo viên sửa" />
          <span className="self-center text-sm text-slate-500">/ {item.maxScore}</span>
          <Button variant="secondary" className="h-10 w-10 px-0" aria-label="Tăng điểm"><Plus className="h-4 w-4" /></Button>
        </div>
      </div>
      <div className="mt-3">
        <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-400">Nhận xét</p>
        <FeedbackEditor value={item.feedback} />
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button className="h-9"><Check className="h-4 w-4" />Duyệt</Button>
        <Button variant="secondary" className="h-9"><Edit3 className="h-4 w-4" />Chỉnh sửa</Button>
        <Button variant="ghost" className="h-9"><Flag className="h-4 w-4" />Cần xem lại</Button>
      </div>
    </div>
  )
}
