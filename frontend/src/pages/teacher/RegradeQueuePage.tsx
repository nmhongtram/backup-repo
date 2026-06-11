import { useState } from 'react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { Modal } from '@/components/ui/Modal'
import { Table, Td, Th } from '@/components/ui/Table'
import { Textarea } from '@/components/ui/Textarea'
import { regradeRequests } from '@/data/mockData'

export function RegradeQueuePage() {
  const [open, setOpen] = useState(false)
  return (
    <div className="page-shell">
      <Card><CardHeader><h2 className="font-bold">Danh sách yêu cầu phúc khảo</h2></CardHeader><CardContent>
        <Table><thead><tr><Th>Học sinh</Th><Th>Bài kiểm tra</Th><Th>Câu/Ý</Th><Th>Lý do</Th><Th>Trạng thái</Th><Th>Thao tác</Th></tr></thead><tbody className="divide-y divide-slate-100">
          {regradeRequests.map((request) => <tr key={request.id}><Td>{request.studentName}</Td><Td>{request.examTitle}</Td><Td>{request.question}</Td><Td>{request.reason}</Td><Td><Badge tone={request.status === 'pending' ? 'yellow' : 'green'}>{request.status === 'pending' ? 'Chờ xử lý' : 'Giáo viên đã phản hồi'}</Badge></Td><Td><Button className="h-9" onClick={() => setOpen(true)}>Phản hồi</Button></Td></tr>)}
        </tbody></Table>
      </CardContent></Card>
      <Modal open={open} title="Phản hồi phúc khảo" onClose={() => setOpen(false)}>
        <div className="space-y-4"><select className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"><option>Giữ điểm</option><option>Cập nhật điểm</option></select><Textarea placeholder="Phản hồi cho học sinh..." /><Button onClick={() => setOpen(false)}>Đánh dấu đã xử lý</Button></div>
      </Modal>
    </div>
  )
}
