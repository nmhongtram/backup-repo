import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Table, Td, Th } from '@/components/ui/Table'
import type { RubricItem } from '@/types/rubric'

export function RubricPreviewTable({ items }: { items: RubricItem[] }) {
  const total = items.reduce((sum, item) => sum + item.maxScore, 0)
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-slate-900">Bảng tiêu chí dự kiến</h3>
        <Badge tone={total === 10 ? 'green' : 'yellow'}>{total === 10 ? 'Khớp tổng điểm 10' : `Tổng điểm chưa khớp: ${total}`}</Badge>
      </div>
      <Table>
        <thead><tr><Th>Câu/Ý</Th><Th>Tiêu chí</Th><Th>Điểm tối đa</Th><Th>Cách trừ điểm</Th><Th>Độ tin cậy</Th><Th>Thao tác</Th></tr></thead>
        <tbody className="divide-y divide-slate-100">
          {items.map((item) => (
            <tr key={item.id}>
              <Td>{item.question}</Td>
              <Td>{item.criteria}</Td>
              <Td>{item.maxScore}</Td>
              <Td>{item.deduction}</Td>
              <Td><Badge tone={item.confidence >= 90 ? 'green' : item.confidence >= 70 ? 'yellow' : 'red'}>{item.confidence}%</Badge></Td>
              <Td><Button variant="ghost" className="h-8 px-2">Sửa</Button></Td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  )
}
