export type AnnotationKind = 'error' | 'uncertain' | 'correct'

export interface Annotation {
  id: string
  kind: AnnotationKind
  x: number
  y: number
  width: number
  height: number
  title: string
  explanation: string
  question: string
  suggestedDeduction: number
  confidence: number
  rubricItemId: string
}
