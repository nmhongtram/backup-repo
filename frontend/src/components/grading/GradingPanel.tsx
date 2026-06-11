import { useState } from 'react'
import { Badge } from '@/components/ui/Badge'
import { Tabs } from '@/components/ui/Tabs'
import type { GradingItem } from '@/types/grading'
import { RubricItemCard } from './RubricItemCard'

export function GradingPanel({ items, activeRubricItemId }: { items: GradingItem[]; activeRubricItemId?: string }) {
  const [tab, setTab] = useState('all')
  const total = items.reduce((sum, item) => sum + item.teacherScore, 0)
  const filtered = items.filter((item) => {
    if (tab === 'pending') return item.status === 'pending'
    if (tab === 'low') return item.confidence < 70
    if (tab === 'regrade') return item.status === 'needs_review'
    if (tab === 'approved') return item.status === 'approved'
    return true
  })

  return (
    <aside className="space-y-4">
      <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
        <p className="text-sm text-slate-500">Tổng điểm tạm tính</p>
        <div className="mt-1 flex items-end justify-between">
          <strong className="text-3xl text-slate-950">{total.toFixed(2)}/10</strong>
          <Badge tone="yellow">2 mục cần xem lại</Badge>
        </div>
      </div>
      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { id: 'all', label: 'Tất cả' },
          { id: 'pending', label: 'Chờ duyệt' },
          { id: 'low', label: 'Độ tin cậy thấp' },
          { id: 'regrade', label: 'Cần chấm lại' },
          { id: 'approved', label: 'Đã duyệt' },
        ]}
      />
      <div className="space-y-3">
        {filtered.map((item) => <RubricItemCard key={item.id} item={item} active={item.rubricItemId === activeRubricItemId} />)}
      </div>
    </aside>
  )
}
