import { useState } from 'react'
import { annotations } from '@/data/mockData'
import type { Annotation } from '@/types/annotation'

export function useAnnotations() {
  const [activeAnnotation, setActiveAnnotation] = useState<Annotation | undefined>(annotations[0])
  return { annotations, activeAnnotation, setActiveAnnotation }
}
