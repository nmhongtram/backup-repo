import { Plus, TrendingUp } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { Table, Td, Th } from '@/components/ui/Table'
import { commonMistakes, recentGrades } from '@/data/mockData'
import { routes } from '@/constants/routes'

export function DashboardPage() {
  const stats = [
    ['Tổng số lớp', '2'],
    ['Bài nộp đang chờ', '24'],
    ['Bài cần AI duyệt lại', '7'],
    ['Điểm trung bình', '7.4'],
  ]
  return (
    <div className="page-shell space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div><h2 className="text-2xl font-black text-slate-950">Xin chào, Cô Mai Anh</h2><p className="text-slate-500">Hôm nay có 7 bài cần xem lại trước khi công bố.</p></div>
        <Link to={routes.teacherNewTest}><Button><Plus className="h-4 w-4" />Tạo bài kiểm tra</Button></Link>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(([label, value]) => <Card key={label}><CardContent><p className="text-sm text-slate-500">{label}</p><p className="mt-2 text-3xl font-black text-slate-950">{value}</p></CardContent></Card>)}
      </div>
      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <Card>
          <CardHeader><h3 className="font-bold text-slate-950">Bài vừa chấm gần đây</h3></CardHeader>
          <CardContent>
            <Table><thead><tr><Th>Học sinh</Th><Th>Bài kiểm tra</Th><Th>Điểm</Th><Th>Tin cậy</Th><Th>Trạng thái</Th></tr></thead><tbody className="divide-y divide-slate-100">
              {recentGrades.map((row) => <tr key={`${row.student}-${row.exam}`}><Td>{row.student}</Td><Td>{row.exam}</Td><Td>{row.score}</Td><Td><Badge tone={row.confidence > 90 ? 'green' : row.confidence > 70 ? 'yellow' : 'red'}>{row.confidence}%</Badge></Td><Td>{row.status}</Td></tr>)}
            </tbody></Table>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><h3 className="flex items-center gap-2 font-bold text-slate-950"><TrendingUp className="h-4 w-4" />Lỗi sai phổ biến</h3></CardHeader>
          <CardContent className="space-y-4">
            {commonMistakes.map((item) => <div key={item.name}><div className="flex justify-between text-sm"><span className="font-semibold">{item.name}</span><span>{item.percent}%</span></div><p className="mt-1 text-sm text-slate-500">{item.recommendation}</p></div>)}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
