import { Download, Filter, Send } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { PageHeader } from '@/components/ui/PageHeader'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { Table, Td, Th, Tr } from '@/components/ui/Table'
import { classes, exams, gradebookRows } from '@/data/mockData'

export function GradebookPage() {
  const rows = gradebookRows.flatMap((row) => row.scores.map((score) => ({
    studentName: row.studentName,
    className: classes.find((item) => item.id === exams.find((exam) => exam.id === score.examId)?.classId)?.name ?? 'Toán 10A1',
    exam: exams.find((item) => item.id === score.examId),
    score,
  })))

  return (
    <div className="page-shell space-y-6">
      <PageHeader
        title="Sổ điểm"
        subtitle="Dạng spreadsheet để rà soát điểm AI gợi ý, điểm giáo viên duyệt và trạng thái công bố."
        actions={<><Button variant="secondary"><Download className="h-4 w-4" />Export Excel</Button><Button variant="secondary"><Download className="h-4 w-4" />Export CSV</Button><Button><Send className="h-4 w-4" />Publish kết quả</Button></>}
      />
      <Card>
        <CardContent className="grid gap-3 md:grid-cols-3">
          <label className="text-sm font-semibold text-slate-700">Lớp<select className="mt-2 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"><option>Tất cả lớp</option>{classes.map((item) => <option key={item.id}>{item.name}</option>)}</select></label>
          <label className="text-sm font-semibold text-slate-700">Bài kiểm tra<select className="mt-2 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"><option>Tất cả bài</option>{exams.map((item) => <option key={item.id}>{item.title}</option>)}</select></label>
          <label className="text-sm font-semibold text-slate-700">Trạng thái<select className="mt-2 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"><option>Tất cả</option><option>Đã publish</option><option>Chưa publish</option></select></label>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><h2 className="flex items-center gap-2 font-bold text-slate-950"><Filter className="h-4 w-4 text-brand-600" />Bảng điểm duyệt cuối</h2></CardHeader>
        <CardContent>
          <Table>
            <thead><tr><Th>Student</Th><Th>Class</Th><Th>Test</Th><Th>AI score</Th><Th>Teacher final score</Th><Th>Difference</Th><Th>Status</Th><Th>Actions</Th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((row) => (
                <Tr key={`${row.studentName}-${row.exam?.id}`}>
                  <Td><span className="font-semibold text-slate-900">{row.studentName}</span></Td>
                  <Td>{row.className}</Td>
                  <Td>{row.exam?.title}</Td>
                  <Td><span className="font-bold text-slate-900">{row.score.aiScore}</span></Td>
                  <Td><span className="text-lg font-black text-brand-700">{row.score.finalScore}</span></Td>
                  <Td><span className={row.score.teacherDelta === 0 ? 'text-slate-500' : row.score.teacherDelta > 0 ? 'font-bold text-emerald-700' : 'font-bold text-rose-700'}>{row.score.teacherDelta > 0 ? '+' : ''}{row.score.teacherDelta}</span></Td>
                  <Td><StatusBadge>{row.score.published ? 'Đã publish' : 'Chờ publish'}</StatusBadge></Td>
                  <Td><Button variant="ghost" className="h-9">Xem</Button></Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
