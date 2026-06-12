import { ConfidenceBadge } from '@/components/ui/ConfidenceBadge'
import type { Annotation } from '@/types/annotation'

export function AnnotationTooltip({ annotation }: { annotation: Annotation }) {
  return (
    <div className="w-80 rounded-2xl border border-slate-200 bg-white p-4 text-sm shadow-2xl">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-slate-400">Lỗi sai</p>
          <h4 className="mt-1 font-bold text-slate-950">{annotation.title}</h4>
        </div>
        <ConfidenceBadge value={annotation.confidence} />
      </div>
      <p className="mt-3 text-slate-600">{annotation.explanation}</p>
      <dl className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3 text-xs">
        <dt className="text-slate-500">Câu/ý liên quan</dt><dd className="font-semibold text-slate-800">{annotation.question}</dd>
        <dt className="text-slate-500">Rubric item</dt><dd className="font-semibold text-slate-800">{annotation.relatedRubricItemId ?? annotation.rubricItemId}</dd>
        <dt className="text-slate-500">Gợi ý trừ điểm</dt><dd className="font-semibold text-rose-700">{annotation.suggestedDeduction} điểm</dd>
      </dl>
    </div>
  )
}
