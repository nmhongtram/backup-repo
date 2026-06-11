import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { Table, Td, Th } from '@/components/ui/Table'
import { StudentAnswerViewer } from '@/components/student/StudentAnswerViewer'
import { RegradeRequestModal } from '@/components/student/RegradeRequestModal'
import { gradingItems } from '@/data/mockData'

export function StudentResultDetailPage() {
  const [open, setOpen] = useState(false)
  return (
    <div className="page-shell space-y-6">
      <Card><CardContent><p className="text-sm text-slate-500">Điểm tổng</p><h1 className="mt-1 text-4xl font-black text-brand-700">6.75/10</h1><p className="mt-3 text-slate-600">Em làm tốt phần lập luận, cần chú ý dấu khi chuyển vế và điều kiện xác định.</p></CardContent></Card>
      <Card><CardHeader><h2 className="font-bold">Điểm từng câu/ý</h2></CardHeader><CardContent><Table><thead><tr><Th>Câu/Ý</Th><Th>Điểm</Th><Th>Feedback</Th><Th>Phúc khảo</Th></tr></thead><tbody className="divide-y divide-slate-100">
        {gradingItems.map((item) => <tr key={item.id}><Td>{item.question}</Td><Td>{item.teacherScore}/{item.maxScore}</Td><Td>{item.feedback}</Td><Td><Button variant="secondary" className="h-9" onClick={() => setOpen(true)}>Yêu cầu phúc khảo</Button></Td></tr>)}
      </tbody></Table></CardContent></Card>
      <StudentAnswerViewer />
      <RegradeRequestModal open={open} onClose={() => setOpen(false)} />
    </div>
  )
}
