import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from '@/hooks/useAuth';
import { ToastProvider } from '@/hooks/useToast';

import { LoginPage, RegisterPage } from '@/pages';
import {
  DashboardPage,
  ClassesPage,
  CreateTestPage,
  UploadSubmissionsPage,
  OCRReviewPage,
  GradingEditorPage,
  GradebookPage,
  MistakeAnalyticsPage,
  RegradeQueuePage,
} from '@/pages';
import {
  StudentDashboardPage,
  StudentResultDetailPage,
  RegradeRequestPage,
} from '@/pages';
import { TeacherLayout, StudentLayout, AuthLayout } from '@/components/layout';
import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/constants';

function ProtectedRoute({ children, role }: { children: React.ReactNode; role?: 'teacher' | 'student' }) {
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) {
    return <div className="p-8 text-center">Đang tải...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} replace />;
  }

  if (role && user?.role !== role) {
    return <Navigate to={user?.role === 'teacher' ? ROUTES.DASHBOARD : ROUTES.STUDENT_DASHBOARD} replace />;
  }

  return <>{children}</>;
}

function TeacherRoutes() {
  return (
    <TeacherLayout>
      <Routes>
        <Route path={ROUTES.DASHBOARD} element={<DashboardPage />} />
        <Route path={ROUTES.CLASSES} element={<ClassesPage />} />
        <Route path={ROUTES.CREATE_TEST} element={<CreateTestPage />} />
        <Route path={ROUTES.UPLOAD_SUBMISSIONS} element={<UploadSubmissionsPage />} />
        <Route path={ROUTES.OCR_REVIEW} element={<OCRReviewPage />} />
        <Route path={ROUTES.GRADING_EDITOR} element={<GradingEditorPage />} />
        <Route path={ROUTES.GRADEBOOK} element={<GradebookPage />} />
        <Route path={ROUTES.MISTAKE_ANALYTICS} element={<MistakeAnalyticsPage />} />
        <Route path={ROUTES.REGRADE_QUEUE} element={<RegradeQueuePage />} />
        <Route path="*" element={<Navigate to={ROUTES.DASHBOARD} replace />} />
      </Routes>
    </TeacherLayout>
  );
}

function StudentRoutes() {
  return (
    <StudentLayout>
      <Routes>
        <Route path={ROUTES.STUDENT_DASHBOARD} element={<StudentDashboardPage />} />
        <Route path={ROUTES.STUDENT_RESULT_DETAIL} element={<StudentResultDetailPage />} />
        <Route path={ROUTES.REGRADE_REQUEST} element={<RegradeRequestPage />} />
        <Route path="*" element={<Navigate to={ROUTES.STUDENT_DASHBOARD} replace />} />
      </Routes>
    </StudentLayout>
  );
}

function AppRoutes() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route
        path={ROUTES.LOGIN}
        element={
          <AuthLayout>
            <LoginPage />
          </AuthLayout>
        }
      />
      <Route
        path={ROUTES.REGISTER}
        element={
          <AuthLayout>
            <RegisterPage />
          </AuthLayout>
        }
      />
      <Route
        path="/teacher/*"
        element={
          <ProtectedRoute role="teacher">
            <TeacherRoutes />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/*"
        element={
          <ProtectedRoute role="student">
            <StudentRoutes />
          </ProtectedRoute>
        }
      />
      <Route
        path="*"
        element={
          user?.role === 'teacher' ? (
            <Navigate to={ROUTES.DASHBOARD} replace />
          ) : user?.role === 'student' ? (
            <Navigate to={ROUTES.STUDENT_DASHBOARD} replace />
          ) : (
            <Navigate to={ROUTES.LOGIN} replace />
          )
        }
      />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <AppRoutes />
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
