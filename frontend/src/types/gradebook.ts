export interface GradebookRow {
  studentId: string
  studentName: string
  scores: Array<{
    examId: string
    finalScore: number
    aiScore: number
    teacherDelta: number
    published: boolean
  }>
}
