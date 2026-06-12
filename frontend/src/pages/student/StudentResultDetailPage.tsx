import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { PageHeader } from '@/components/ui/PageHeader'
import { Progress } from '@/components/ui/Progress'
import { Table, Td, Th, Tr } from '@/components/ui/Table'
import { StudentAnswerViewer } from '@/components/student/StudentAnswerViewer'
import { RegradeRequestModal } from '@/components/student/RegradeRequestModal'
import { gradingItems } from '@/data/mockData'

export function StudentResultDetailPage() {
  const [open, setOpen] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  return (
    <div className="page-shell space-y-6">
      <PageHeader title="Kiểm tra 15 phút Đại số" subtitle="Kết quả đã được giáo viên duyệt và công bố." />
      <Card>
        <CardContent className="grid gap-6 md:grid-cols-[1fr_320px] md:items-center">
          <div>
            <p className="text-sm text-slate-500">Điểm tổng</p>
            <h1 className="mt-1 text-5xl font-black text-brand-700">6.75/10</h1>
            <p className="mt-3 text-slate-600">Em làm tốt phần lập luận, cần chú ý dấu khi chuyển vế và điều kiện xác định.</p>
          </div>
          <div>
            <div className="mb-2 flex justify-between text-sm"><span>Hoàn thành mục tiêu</span><span>67.5%</span></div>
            <Progress value={67.5} />
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><h2 className="font-bold text-slate-950">Điểm từng câu/ý</h2></CardHeader>
        <CardContent>
          <Table>
            <thead><tr><Th>Câu/Ý</Th><Th>Điểm đạt</Th><Th>Điểm tối đa</Th><Th>Nhận xét</Th><Th>Phúc khảo</Th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {gradingItems.map((item) => (
                <Tr key={item.id}>
                  <Td><span className="font-semibold text-slate-900">{item.question}</span></Td>
                  <Td><span className="font-black text-brand-700">{item.teacherScore}</span></Td>
                  <Td>{item.maxScore}</Td>
                  <Td>{item.feedback}</Td>
                  <Td><Button variant="secondary" className="h-9" onClick={() => setOpen(true)}>{submitted ? 'Chờ xử lý' : 'Yêu cầu phúc khảo'}</Button></Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        </CardContent>
      </Card>
      <StudentAnswerViewer />
      <RegradeRequestModal open={open} onClose={() => setOpen(false)} onSubmit={() => setSubmitted(true)} />
    </div>
  )
}
