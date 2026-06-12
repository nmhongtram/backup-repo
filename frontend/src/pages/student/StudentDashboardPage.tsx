import { ArrowRight, BookOpenCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageHeader } from '@/components/ui/PageHeader'
import { Progress } from '@/components/ui/Progress'
import { StudentScoreCard } from '@/components/student/StudentScoreCard'
import { routes } from '@/constants/routes'

export function StudentDashboardPage() {
  const hasResults = true
  return (
    <div className="page-shell space-y-6">
      <PageHeader title="Kết quả học tập" subtitle="Các bài kiểm tra đã được giáo viên công bố." />
      <Card>
        <CardContent className="grid gap-6 md:grid-cols-[1fr_320px] md:items-center">
          <div>
            <p className="text-sm font-semibold text-slate-500">Điểm trung bình gần nhất</p>
            <p className="mt-2 text-4xl font-black text-brand-700">7.6/10</p>
            <p className="mt-2 text-sm text-slate-500">Cần chú ý điều kiện xác định và hằng đẳng thức đáng nhớ.</p>
          </div>
          <div>
            <div className="mb-2 flex justify-between text-sm"><span>Tiến độ mục tiêu 8.0</span><span>76%</span></div>
            <Progress value={76} />
          </div>
        </CardContent>
      </Card>
      {hasResults ? (
        <div className="grid gap-4 md:grid-cols-2">
          <StudentScoreCard title="Hình học không gian" score={8.5} publishedAt="10/06/2026" />
          <StudentScoreCard title="Kiểm tra 15 phút Đại số" score={6.75} publishedAt="11/06/2026" />
        </div>
      ) : <EmptyState title="Chưa có điểm công bố" description="Khi giáo viên publish kết quả, bài kiểm tra sẽ xuất hiện tại đây." icon={<BookOpenCheck className="h-6 w-6" />} />}
      <Link to={routes.studentResult}><Button>Xem chi tiết bài gần nhất<ArrowRight className="h-4 w-4" /></Button></Link>
    </div>
  )
}
