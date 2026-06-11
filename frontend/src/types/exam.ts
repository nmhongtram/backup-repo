export interface Exam {
  id: string
  title: string
  classId: string
  date: string
  maxScore: number
  status: 'draft' | 'grading' | 'published'
}
