import { Minus, Plus, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import type { Annotation } from '@/types/annotation'
import { AnnotationOverlay } from './AnnotationOverlay'
import { AnnotationTooltip } from './AnnotationTooltip'

export function AnswerImageViewer({ annotations, activeAnnotation, onSelect }: { annotations: Annotation[]; activeAnnotation?: Annotation; onSelect: (annotation: Annotation) => void }) {
  const [zoom, setZoom] = useState(100)
  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-soft">
      <div className="flex flex-col gap-3 border-b border-slate-100 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-bold text-slate-950">Ảnh bài làm</h2>
          <p className="text-sm text-slate-500">Click vùng tô màu để xem giải thích.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" className="h-9 w-9 px-0" onClick={() => setZoom((z) => Math.max(70, z - 10))} aria-label="Thu nhỏ"><Minus className="h-4 w-4" /></Button>
          <Button variant="secondary" className="h-9 px-3">{zoom}%</Button>
          <Button variant="secondary" className="h-9 w-9 px-0" onClick={() => setZoom((z) => Math.min(140, z + 10))} aria-label="Phóng to"><Plus className="h-4 w-4" /></Button>
          <Button variant="ghost" className="h-9 w-9 px-0" onClick={() => setZoom(100)} aria-label="Đặt lại zoom"><RotateCcw className="h-4 w-4" /></Button>
        </div>
      </div>
      <div className="relative max-h-[calc(100vh-250px)] min-h-[620px] overflow-auto rounded-b-2xl bg-slate-100 p-4">
        <div className="relative mx-auto aspect-[3/4] min-h-[560px] w-full max-w-[720px] origin-top rounded-xl bg-white shadow-soft" style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'top center' }}>
          <div className="absolute inset-0 p-8 text-slate-800">
            <p className="mb-5 text-sm font-semibold">Nguyễn Văn A - Kiểm tra 15 phút Đại số</p>
            <div className="space-y-8 font-serif text-lg leading-8">
              <p>Câu 1a: 2x - 3 = 7 → 2x = 7 - 3 → x = 2</p>
              <p>Câu 1b: (x + 1) / (x - 2) = 3 → x + 1 = 3x - 6</p>
              <p>Câu 2: (a - b)² = a² + b². Suy ra biểu thức còn 2ab.</p>
              <p>Câu 3: Vậy nghiệm của phương trình là x = 4.</p>
            </div>
          </div>
          <AnnotationOverlay annotations={annotations} activeId={activeAnnotation?.id} onSelect={onSelect} />
          {activeAnnotation ? (
            <div className="absolute left-[38%] top-[9%] z-10">
              <AnnotationTooltip annotation={activeAnnotation} />
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}
