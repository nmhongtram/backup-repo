import { Badge } from '@/components/ui/Badge'
import type { Annotation } from '@/types/annotation'

export function AnnotationTooltip({ annotation }: { annotation: Annotation }) {
  return (
    <div className="w-72 rounded-lg border border-slate-200 bg-white p-4 text-sm shadow-xl">
      <div className="flex items-start justify-between gap-3">
        <h4 className="font-bold text-slate-950">{annotation.title}</h4>
        <Badge tone={annotation.confidence >= 90 ? 'green' : annotation.confidence >= 70 ? 'yellow' : 'red'}>{annotation.confidence}%</Badge>
      </div>
      <p className="mt-2 text-slate-600">{annotation.explanation}</p>
      <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
        <dt className="text-slate-500">Câu/ý</dt><dd className="font-semibold text-slate-800">{annotation.question}</dd>
        <dt className="text-slate-500">Gợi ý trừ</dt><dd className="font-semibold text-rose-700">{annotation.suggestedDeduction} điểm</dd>
      </dl>
    </div>
  )
}
