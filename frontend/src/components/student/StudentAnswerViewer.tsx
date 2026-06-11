import { useState } from 'react'
import { annotations } from '@/data/mockData'
import type { Annotation } from '@/types/annotation'
import { AnswerImageViewer } from '@/components/grading/AnswerImageViewer'

export function StudentAnswerViewer() {
  const [active, setActive] = useState<Annotation | undefined>(annotations[0])
  return <AnswerImageViewer annotations={annotations} activeAnnotation={active} onSelect={setActive} />
}
