export const ROUTES = {
  // Auth
  LOGIN: '/login',
  REGISTER: '/register',

  // Teacher
  DASHBOARD: '/teacher/dashboard',
  CLASSES: '/teacher/classes',
  CREATE_TEST: '/teacher/create-test',
  UPLOAD_SUBMISSIONS: '/teacher/upload-submissions',
  OCR_REVIEW: '/teacher/ocr-review',
  GRADING_EDITOR: '/teacher/grading/:submissionId',
  GRADEBOOK: '/teacher/gradebook',
  MISTAKE_ANALYTICS: '/teacher/mistake-analytics',
  REGRADE_QUEUE: '/teacher/regrade-queue',

  // Student
  STUDENT_DASHBOARD: '/student/dashboard',
  STUDENT_RESULT_DETAIL: '/student/result/:gradeId',
  REGRADE_REQUEST: '/student/regrade-request',

  // API
  API_AUTH_LOGIN: '/api/auth/login',
  API_AUTH_REGISTER: '/api/auth/register',
  API_AUTH_ME: '/api/auth/me',
  API_CLASSES: '/api/classes',
  API_EXAMS: '/api/exams',
  API_RUBRICS: '/api/rubrics',
  API_SUBMISSIONS: '/api/submissions',
  API_GRADINGS: '/api/gradings',
  API_GRADEBOOK: '/api/gradebook',
  API_REGRADES: '/api/regrades',
} as const;

export type RouteKey = keyof typeof ROUTES;
