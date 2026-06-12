import { Pencil, Trash2 } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { ConfidenceBadge } from '@/components/ui/ConfidenceBadge'
import { Table, Td, Th, Tr } from '@/components/ui/Table'
import type { RubricItem } from '@/types/rubric'

export function RubricPreviewTable({ items }: { items: RubricItem[] }) {
  const total = items.reduce((sum, item) => sum + item.maxScore, 0)
  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <h3 className="font-semibold text-slate-900">Bảng tiêu chí dự kiến</h3>
        <Badge tone={total === 10 ? 'green' : 'yellow'}>{total === 10 ? 'Khớp tổng điểm 10' : `Tổng điểm chưa khớp: ${total}`}</Badge>
      </div>
      <Table>
        <thead><tr><Th>Câu/Ý</Th><Th>Tiêu chí</Th><Th>Điểm tối đa</Th><Th>Cách trừ điểm</Th><Th>Độ tin cậy</Th><Th>Thao tác</Th></tr></thead>
        <tbody className="divide-y divide-slate-100">
          {items.map((item) => (
            <Tr key={item.id}>
              <Td><span className="font-bold text-slate-950">{item.question}</span></Td>
              <Td>{item.criteria}</Td>
              <Td><span className="rounded-lg bg-brand-50 px-2 py-1 font-black text-brand-700">{item.maxScore}</span></Td>
              <Td>{item.deduction}</Td>
              <Td><ConfidenceBadge value={item.confidence} /></Td>
              <Td>
                <div className="flex gap-1">
                  <Button variant="ghost" className="h-8 w-8 px-0" aria-label="Sửa tiêu chí"><Pencil className="h-4 w-4" /></Button>
                  <Button variant="ghost" className="h-8 w-8 px-0 text-rose-600" aria-label="Xóa tiêu chí"><Trash2 className="h-4 w-4" /></Button>
                </div>
              </Td>
            </Tr>
          ))}
        </tbody>
      </Table>
    </div>
  )
}
