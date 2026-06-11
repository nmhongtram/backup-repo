import type { Annotation } from '@/types/annotation'
import { cn } from '@/utils/cn'

const tone = {
  error: 'border-rose-500 bg-rose-500/10',
  uncertain: 'border-amber-500 bg-amber-400/15',
  correct: 'border-emerald-500 bg-emerald-500/10',
}

export function AnnotationOverlay({ annotations, activeId, onSelect }: { annotations: Annotation[]; activeId?: string; onSelect: (annotation: Annotation) => void }) {
  return (
    <>
      {annotations.map((annotation) => (
        <button
          key={annotation.id}
          onClick={() => onSelect(annotation)}
          className={cn('absolute rounded border-2 transition hover:scale-[1.02]', tone[annotation.kind], activeId === annotation.id && 'ring-4 ring-brand-200')}
          style={{ left: `${annotation.x}%`, top: `${annotation.y}%`, width: `${annotation.width}%`, height: `${annotation.height}%` }}
          aria-label={annotation.title}
        />
      ))}
    </>
  )
}
