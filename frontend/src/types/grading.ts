export type GradingStatus = 'pending' | 'approved' | 'edited' | 'needs_review'

export interface GradingItem {
  id: string
  rubricItemId: string
  question: string
  aiScore: number
  teacherScore: number
  maxScore: number
  confidence: number
  feedback: string
  status: GradingStatus
}
