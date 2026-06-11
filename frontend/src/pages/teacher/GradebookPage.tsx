import { Download, Send } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { Table, Td, Th } from '@/components/ui/Table'
import { exams, gradebookRows } from '@/data/mockData'

export function GradebookPage() {
  return (
    <div className="page-shell space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-slate-500">Bảng điểm dạng spreadsheet, có điểm cuối cùng, điểm AI gợi ý và phần giáo viên đã sửa.</p>
        <div className="flex gap-2"><Button variant="secondary"><Download className="h-4 w-4" />Export Excel/CSV</Button><Button><Send className="h-4 w-4" />Publish kết quả</Button></div>
      </div>
      <Card><CardHeader><h2 className="font-bold">Sổ điểm lớp 10A1</h2></CardHeader><CardContent>
        <Table><thead><tr><Th>Học sinh</Th>{exams.map((exam) => <Th key={exam.id}>{exam.title}</Th>)}<Th>Chênh lệch GV sửa</Th></tr></thead><tbody className="divide-y divide-slate-100">
          {gradebookRows.map((row) => <tr key={row.studentId}><Td>{row.studentName}</Td>{exams.map((exam) => { const score = row.scores.find((s) => s.examId === exam.id); return <Td key={exam.id}>{score ? `${score.finalScore} (AI ${score.aiScore})` : '-'}</Td> })}<Td>{row.scores[0]?.teacherDelta ?? 0}</Td></tr>)}
        </tbody></Table>
      </CardContent></Card>
    </div>
  )
}
