import { CheckCheck, Save, XCircle } from 'lucide-react'
import { useState } from 'react'
import { AnswerImageViewer } from '@/components/grading/AnswerImageViewer'
import { GradingPanel } from '@/components/grading/GradingPanel'
import { RejectSubmissionModal } from '@/components/grading/RejectSubmissionModal'
import { Button } from '@/components/ui/Button'
import { annotations, gradingItems } from '@/data/mockData'
import type { Annotation } from '@/types/annotation'

export function GradingEditorPage() {
  const [active, setActive] = useState<Annotation | undefined>(annotations[0])
  const [rejectOpen, setRejectOpen] = useState(false)
  return (
    <div className="page-shell space-y-4">
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.35fr)_520px]">
        <AnswerImageViewer annotations={annotations} activeAnnotation={active} onSelect={setActive} />
        <GradingPanel items={gradingItems} activeRubricItemId={active?.rubricItemId} />
      </div>
      <div className="sticky bottom-0 z-20 -mx-4 border-t border-slate-200 bg-white/95 px-4 py-4 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary"><CheckCheck className="h-4 w-4" />Duyệt tất cả mục tin cậy cao</Button>
          <Button variant="danger" onClick={() => setRejectOpen(true)}><XCircle className="h-4 w-4" />Đánh dấu cần chấm lại</Button>
          <Button><Save className="h-4 w-4" />Lưu điểm cuối cùng</Button>
        </div>
      </div>
      <RejectSubmissionModal open={rejectOpen} onClose={() => setRejectOpen(false)} />
    </div>
  )
}
