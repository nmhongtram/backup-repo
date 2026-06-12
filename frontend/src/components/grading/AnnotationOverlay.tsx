import type { Annotation } from '@/types/annotation'
import { cn } from '@/utils/cn'

const tone = {
  error: 'border-rose-500 bg-rose-500/10 shadow-rose-500/20',
  uncertain: 'border-amber-500 bg-amber-400/20 shadow-amber-500/20',
  correct: 'border-emerald-500 bg-emerald-500/10 shadow-emerald-500/20',
}

export function AnnotationOverlay({ annotations, activeId, onSelect }: { annotations: Annotation[]; activeId?: string; onSelect: (annotation: Annotation) => void }) {
  return (
    <>
      {annotations.map((annotation) => (
        <button
          key={annotation.id}
          onClick={() => onSelect(annotation)}
          className={cn('absolute rounded-md border-2 shadow-lg transition-all hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-200', tone[annotation.kind], activeId === annotation.id && 'ring-4 ring-brand-300 ring-offset-2')}
          style={{ left: `${annotation.x}%`, top: `${annotation.y}%`, width: `${annotation.width}%`, height: `${annotation.height}%` }}
          aria-label={annotation.title}
        />
      ))}
    </>
  )
}
