import { useState } from 'react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { PageHeader } from '@/components/ui/PageHeader'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { Table, Td, Th, Tr } from '@/components/ui/Table'
import { Textarea } from '@/components/ui/Textarea'
import { regradeStatus } from '@/constants/status'
import { annotations, regradeRequests } from '@/data/mockData'
import type { RegradeRequest } from '@/types/regrade'

export function RegradeQueuePage() {
  const [selected, setSelected] = useState<RegradeRequest | null>(null)
  const preview = annotations[1]

  return (
    <div className="page-shell space-y-6">
      <PageHeader title="Yêu cầu phúc khảo" subtitle="Rà soát lý do học sinh, annotation liên quan và phản hồi minh bạch." />
      <Card>
        <CardHeader><h2 className="font-bold text-slate-950">Danh sách yêu cầu phúc khảo</h2></CardHeader>
        <CardContent>
          <Table>
            <thead><tr><Th>Học sinh</Th><Th>Bài kiểm tra</Th><Th>Câu/Ý</Th><Th>Điểm hiện tại</Th><Th>Lý do</Th><Th>Trạng thái</Th><Th>Thao tác</Th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {regradeRequests.map((request) => (
                <Tr key={request.id}>
                  <Td><span className="font-semibold text-slate-900">{request.studentName}</span></Td>
                  <Td>{request.examTitle}</Td>
                  <Td>{request.question}</Td>
                  <Td><span className="font-black text-brand-700">{request.currentScore}</span></Td>
                  <Td><span className="line-clamp-2 max-w-xs">{request.reason}</span></Td>
                  <Td><StatusBadge>{regradeStatus[request.status]}</StatusBadge></Td>
                  <Td><Button className="h-9" onClick={() => setSelected(request)}>Review</Button></Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        </CardContent>
      </Card>

      <Modal open={Boolean(selected)} title="Phản hồi phúc khảo" onClose={() => setSelected(null)}>
        {selected ? (
          <div className="space-y-5">
            <div className="grid gap-3 rounded-2xl bg-slate-50 p-4 text-sm">
              <div className="flex justify-between gap-4"><span className="text-slate-500">Học sinh</span><strong>{selected.studentName}</strong></div>
              <div className="flex justify-between gap-4"><span className="text-slate-500">Bài kiểm tra</span><strong>{selected.examTitle}</strong></div>
              <div className="flex justify-between gap-4"><span className="text-slate-500">Rubric item</span><strong>{selected.question}</strong></div>
              <div className="flex justify-between gap-4"><span className="text-slate-500">Điểm hiện tại</span><strong>{selected.currentScore}</strong></div>
            </div>
            <div>
              <p className="mb-2 text-sm font-bold text-slate-700">Lý do học sinh</p>
              <div className="rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-600">{selected.reason}</div>
            </div>
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-amber-950">Annotation liên quan</p>
                  <p className="mt-1 text-sm text-amber-800">{preview.title}: {preview.explanation}</p>
                </div>
                <Badge tone="yellow">{preview.confidence}%</Badge>
              </div>
            </div>
            <label className="block text-sm font-semibold text-slate-700">Điểm mới<Input className="mt-2" type="number" step="0.25" defaultValue={selected.currentScore} /></label>
            <Textarea placeholder="Nhập phản hồi cho học sinh..." defaultValue={selected.teacherResponse ?? ''} />
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setSelected(null)}>Giữ điểm</Button>
              <Button onClick={() => setSelected(null)}>Cập nhật điểm</Button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  )
}
