import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { StudentScoreCard } from '@/components/student/StudentScoreCard'
import { routes } from '@/constants/routes'

export function StudentDashboardPage() {
  const hasResults = true
  return (
    <div className="page-shell space-y-6">
      <h1 className="text-2xl font-black text-slate-950">Bài kiểm tra đã công bố</h1>
      {hasResults ? (
        <div className="grid gap-4 md:grid-cols-2">
          <StudentScoreCard title="Kiểm tra Hàm số lớp 12" score={8.5} publishedAt="10/06/2026" />
          <StudentScoreCard title="Kiểm tra 15 phút Đại số" score={6.75} publishedAt="11/06/2026" />
        </div>
      ) : <Card><CardContent className="text-center text-slate-500">Chưa có bài kiểm tra nào được công bố.</CardContent></Card>}
      <Link to={routes.studentResult}><Button>Xem chi tiết bài gần nhất</Button></Link>
    </div>
  )
}
