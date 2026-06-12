import { Outlet, useLocation } from 'react-router-dom'
import { Header } from './Header'
import { TeacherSidebar } from './TeacherSidebar'

const titles: Record<string, string> = {
  '/teacher/dashboard': 'Tổng quan',
  '/teacher/classes': 'Quản lý lớp học',
  '/teacher/tests/new': 'Tạo bài kiểm tra',
  '/teacher/gradebook': 'Sổ điểm',
  '/teacher/analytics': 'Phân tích lỗi phổ biến',
  '/teacher/regrade-requests': 'Yêu cầu phúc khảo',
}

export function AppLayout() {
  const location = useLocation()
  const title = titles[location.pathname] ?? (location.pathname.includes('ocr-review') ? 'Kiểm tra OCR' : location.pathname.includes('grading') ? 'Duyệt chấm bài' : location.pathname.includes('upload') ? 'Tải bài làm' : 'GradeMind')

  return (
    <div className="min-h-screen bg-[#F7F7FF]">
      <TeacherSidebar />
      <div className="lg:pl-[280px]">
        <Header title={title} subtitle="Luôn có giáo viên duyệt lại trước khi công bố điểm." />
        <main>
          <Outlet />
        </main>
      </div>
    </div>
  )
}
