export interface RegradeRequest {
  id: string
  studentName: string
  examTitle: string
  question: string
  currentScore: number
  reason: string
  status: 'pending' | 'replied' | 'updated' | 'rejected'
  teacherResponse?: string
}
