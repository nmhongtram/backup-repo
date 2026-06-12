import { AlertTriangle, BookOpenCheck, ClipboardList, GraduationCap, Plus, TrendingUp } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { ConfidenceBadge } from '@/components/ui/ConfidenceBadge'
import { PageHeader } from '@/components/ui/PageHeader'
import { Progress } from '@/components/ui/Progress'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { Table, Td, Th, Tr } from '@/components/ui/Table'
import { commonMistakes, recentGrades } from '@/data/mockData'
import { routes } from '@/constants/routes'

const stats = [
  { label: 'Tổng số lớp', value: '3', icon: GraduationCap, tone: 'bg-blue-50 text-blue-700' },
  { label: 'Bài nộp đang chờ', value: '24', icon: ClipboardList, tone: 'bg-amber-50 text-amber-700' },
  { label: 'Cần giáo viên duyệt', value: '7', icon: AlertTriangle, tone: 'bg-rose-50 text-rose-700' },
  { label: 'Điểm trung bình', value: '7.4', icon: BookOpenCheck, tone: 'bg-emerald-50 text-emerald-700' },
]

export function DashboardPage() {
  return (
    <div className="page-shell space-y-6">
      <PageHeader
        title="Chào buổi sáng, Thầy Hoàng"
        subtitle="Đây là tổng quan tình hình chấm bài hôm nay."
        actions={<Link to={routes.teacherNewTest}><Button><Plus className="h-4 w-4" />Tạo bài kiểm tra</Button></Link>}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="transition hover:-translate-y-0.5 hover:shadow-lg">
            <CardContent className="flex min-h-32 items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">{stat.label}</p>
                <p className="mt-2 text-3xl font-black tracking-tight text-slate-950">{stat.value}</p>
              </div>
              <div className={`grid h-12 w-12 place-items-center rounded-2xl ${stat.tone}`}>
                <stat.icon className="h-6 w-6" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.55fr_0.95fr]">
        <Card>
          <CardHeader>
            <div>
              <h3 className="font-bold text-slate-950">Bài vừa chấm gần đây</h3>
              <p className="mt-1 text-sm text-slate-500">Các bài cần duyệt hoặc công bố điểm trong ngày.</p>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <thead><tr><Th>Học sinh</Th><Th>Bài kiểm tra</Th><Th>Điểm</Th><Th>Tin cậy</Th><Th>Trạng thái</Th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {recentGrades.map((row) => (
                  <Tr key={`${row.student}-${row.exam}`}>
                    <Td><span className="font-semibold text-slate-900">{row.student}</span></Td>
                    <Td>{row.exam}</Td>
                    <Td><span className="text-lg font-black text-brand-700">{row.score}</span></Td>
                    <Td><ConfidenceBadge value={row.confidence} /></Td>
                    <Td><StatusBadge>{row.status}</StatusBadge></Td>
                  </Tr>
                ))}
              </tbody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h3 className="flex items-center gap-2 font-bold text-slate-950"><TrendingUp className="h-4 w-4 text-violet-600" />Lỗi sai phổ biến</h3>
          </CardHeader>
          <CardContent className="space-y-5">
            {commonMistakes.slice(0, 4).map((item) => (
              <div key={item.name} className="space-y-2">
                <div className="flex justify-between gap-4 text-sm">
                  <span className="font-semibold text-slate-900">{item.name}</span>
                  <span className="font-bold text-brand-700">{item.percent}%</span>
                </div>
                <Progress value={item.percent} />
                <p className="text-sm text-slate-500">{item.recommendation}</p>
              </div>
            ))}
            <Link to={routes.teacherAnalytics}><Button variant="secondary" className="w-full">Phân tích chi tiết</Button></Link>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
