import { useState } from 'react'
import { Badge } from '@/components/ui/Badge'
import { Tabs } from '@/components/ui/Tabs'
import type { GradingItem } from '@/types/grading'
import { RubricItemCard } from './RubricItemCard'

export function GradingPanel({ items, activeRubricItemId }: { items: GradingItem[]; activeRubricItemId?: string }) {
  const [tab, setTab] = useState('all')
  const total = items.reduce((sum, item) => sum + item.teacherScore, 0)
  const reviewCount = items.filter((item) => item.confidence < 80 || item.status === 'needs_review').length
  const filtered = items.filter((item) => {
    if (tab === 'pending') return item.status === 'pending'
    if (tab === 'low') return item.confidence < 80
    if (tab === 'regrade') return item.status === 'needs_review'
    if (tab === 'approved') return item.status === 'approved'
    return true
  })

  return (
    <aside className="space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm text-slate-500">Tổng điểm tạm tính</p>
            <strong className="mt-1 block text-3xl text-slate-950">{total.toFixed(2)}/10</strong>
          </div>
          <Badge tone={reviewCount > 0 ? 'yellow' : 'green'}>{reviewCount} mục cần xem</Badge>
        </div>
      </div>
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-soft">
        <div className="mb-4">
          <h2 className="font-bold text-slate-950">Chi tiết chấm điểm</h2>
          <p className="mt-1 text-sm text-slate-500">Duyệt từng tiêu chí trước khi lưu điểm cuối cùng.</p>
        </div>
        <Tabs
          value={tab}
          onChange={setTab}
          tabs={[
            { id: 'all', label: 'All' },
            { id: 'pending', label: 'Pending review' },
            { id: 'low', label: 'Low confidence' },
            { id: 'regrade', label: 'Needs regrading' },
            { id: 'approved', label: 'Approved' },
          ]}
        />
      </div>
      <div className="space-y-3">
        {filtered.map((item) => <RubricItemCard key={item.id} item={item} active={item.rubricItemId === activeRubricItemId} />)}
      </div>
    </aside>
  )
}
