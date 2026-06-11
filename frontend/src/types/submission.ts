export interface Submission {
  id: string
  studentId: string
  examId: string
  filename: string
  status: 'ready' | 'ocr' | 'blurry' | 'error' | 'approved' | 'regrade'
  progress: number
  ocrConfidence: number
}
