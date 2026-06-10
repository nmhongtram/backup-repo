import { ReactNode } from 'react';

interface LayoutProps {
  children: ReactNode;
}

export function TeacherLayout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen flex">
      <aside className="w-64 bg-gray-900 text-white p-4">
        <h1 className="text-xl font-bold mb-8">GradeMind</h1>
        <nav className="space-y-2">
          <a href="/dashboard" className="block px-4 py-2 rounded hover:bg-gray-800">Dashboard</a>
          <a href="/classes" className="block px-4 py-2 rounded hover:bg-gray-800">Lớp học</a>
          <a href="/create-test" className="block px-4 py-2 rounded hover:bg-gray-800">Tạo bài kiểm tra</a>
          <a href="/upload-submissions" className="block px-4 py-2 rounded hover:bg-gray-800">Tải bài lên</a>
          <a href="/gradebook" className="block px-4 py-2 rounded hover:bg-gray-800">Bảng điểm</a>
          <a href="/mistake-analytics" className="block px-4 py-2 rounded hover:bg-gray-800">Phân tích lỗi</a>
          <a href="/regrade-queue" className="block px-4 py-2 rounded hover:bg-gray-800">Phúc khảo</a>
        </nav>
      </aside>
      <main className="flex-1 bg-gray-50">{children}</main>
    </div>
  );
}

export function StudentLayout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen flex">
      <aside className="w-64 bg-gray-900 text-white p-4">
        <h1 className="text-xl font-bold mb-8">GradeMind</h1>
        <nav className="space-y-2">
          <a href="/student/dashboard" className="block px-4 py-2 rounded hover:bg-gray-800">Bảng điểm</a>
          <a href="/student/regrade-request" className="block px-4 py-2 rounded hover:bg-gray-800">Yêu cầu phúc khảo</a>
        </nav>
      </aside>
      <main className="flex-1 bg-gray-50">{children}</main>
    </div>
  );
}

export function AuthLayout({ children }: LayoutProps) {
  return <div className="min-h-screen bg-gray-50">{children}</div>;
}
