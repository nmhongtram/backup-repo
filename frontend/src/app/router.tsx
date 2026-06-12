import { Navigate, createBrowserRouter } from 'react-router-dom'
import { AppLayout } from '@/components/layout/AppLayout'
import { StudentLayout } from '@/components/layout/StudentLayout'
import { LoginPage } from '@/pages/auth/LoginPage'
import { RegisterPage } from '@/pages/auth/RegisterPage'
import { ClassesPage } from '@/pages/teacher/ClassesPage'
import { CreateTestPage } from '@/pages/teacher/CreateTestPage'
import { DashboardPage } from '@/pages/teacher/DashboardPage'
import { GradebookPage } from '@/pages/teacher/GradebookPage'
import { GradingEditorPage } from '@/pages/teacher/GradingEditorPage'
import { MistakeAnalyticsPage } from '@/pages/teacher/MistakeAnalyticsPage'
import { OCRReviewPage } from '@/pages/teacher/OCRReviewPage'
import { RegradeQueuePage } from '@/pages/teacher/RegradeQueuePage'
import { UploadSubmissionsPage } from '@/pages/teacher/UploadSubmissionsPage'
import { StudentDashboardPage } from '@/pages/student/StudentDashboardPage'
import { StudentRegradePage } from '@/pages/student/StudentRegradePage'
import { StudentResultDetailPage } from '@/pages/student/StudentResultDetailPage'

export const router = createBrowserRouter([
  { path: '/', element: <Navigate to="/login" replace /> },
  { path: '/login', element: <LoginPage /> },
  { path: '/register', element: <RegisterPage /> },
  {
    path: '/teacher',
    element: <AppLayout />,
    children: [
      { index: true, element: <Navigate to="/teacher/dashboard" replace /> },
      { path: 'dashboard', element: <DashboardPage /> },
      { path: 'classes', element: <ClassesPage /> },
      { path: 'tests/new', element: <CreateTestPage /> },
      { path: 'tests/:testId/upload', element: <UploadSubmissionsPage /> },
      { path: 'submissions/:submissionId/ocr-review', element: <OCRReviewPage /> },
      { path: 'submissions/:submissionId/grading', element: <GradingEditorPage /> },
      { path: 'gradebook', element: <GradebookPage /> },
      { path: 'analytics', element: <MistakeAnalyticsPage /> },
      { path: 'regrade-requests', element: <RegradeQueuePage /> },
    ],
  },
  {
    path: '/student',
    element: <StudentLayout />,
    children: [
      { index: true, element: <Navigate to="/student/dashboard" replace /> },
      { path: 'dashboard', element: <StudentDashboardPage /> },
      { path: 'results/:resultId', element: <StudentResultDetailPage /> },
      { path: 'regrade/:requestId', element: <StudentRegradePage /> },
    ],
  },
  { path: '*', element: <Navigate to="/login" replace /> },
])
