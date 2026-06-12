export type AnnotationKind = 'error' | 'uncertain' | 'correct'

export interface Annotation {
  id: string
  kind: AnnotationKind
  color?: 'red' | 'yellow' | 'green'
  bbox?: {
    x: number
    y: number
    width: number
    height: number
  }
  x: number
  y: number
  width: number
  height: number
  title: string
  errorType?: string
  explanation: string
  question: string
  suggestedDeduction: number
  confidence: number
  rubricItemId: string
  relatedRubricItemId?: string
}
