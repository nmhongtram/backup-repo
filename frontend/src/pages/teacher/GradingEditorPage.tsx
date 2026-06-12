import { ArrowLeft, BarChart3, CheckCheck, Save, XCircle } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AnswerImageViewer } from '@/components/grading/AnswerImageViewer'
import { GradingPanel } from '@/components/grading/GradingPanel'
import { RejectSubmissionModal } from '@/components/grading/RejectSubmissionModal'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { annotations, gradingItems } from '@/data/mockData'
import type { Annotation } from '@/types/annotation'
import { routes } from '@/constants/routes'

export function GradingEditorPage() {
  const [active, setActive] = useState<Annotation | undefined>(annotations[0])
  const [rejectOpen, setRejectOpen] = useState(false)
  const [rejected, setRejected] = useState(false)
  const visibleItems = rejected ? gradingItems.map((item) => ({ ...item, status: 'needs_review' as const })) : gradingItems
  const total = visibleItems.reduce((sum, item) => sum + item.teacherScore, 0)

  return (
    <div className="workspace-shell space-y-4 pb-24">
      <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-soft">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex items-center gap-3">
            <Link to={routes.teacherDashboard}><Button variant="ghost" className="h-10 w-10 px-0" aria-label="Quay lại"><ArrowLeft className="h-4 w-4" /></Button></Link>
            <div>
              <h2 className="font-black text-slate-950">Nguyễn Văn A</h2>
              <p className="text-sm text-slate-500">Kiểm tra 15 phút Đại số · Toán 10A1</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {rejected ? <Badge tone="yellow">Cần chấm lại</Badge> : null}
            <Badge tone="blue">Tạm tính {total.toFixed(2)}/10</Badge>
            <Button variant="secondary"><BarChart3 className="h-4 w-4" />Tổng quan bài</Button>
          </div>
        </div>
      </div>

      {rejected ? (
        <div className="flex flex-col gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 sm:flex-row sm:items-center sm:justify-between">
          <span>Bài này đã được chuyển vào hàng đợi giáo viên chấm lại.</span>
          <Badge tone="yellow">Cần chấm lại</Badge>
        </div>
      ) : null}

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_520px]">
        <AnswerImageViewer annotations={annotations} activeAnnotation={active} onSelect={setActive} />
        <GradingPanel items={visibleItems} activeRubricItemId={active?.rubricItemId} />
      </div>

      <div className="fixed bottom-0 left-0 right-0 z-20 border-t border-slate-200 bg-white/95 px-4 py-4 shadow-2xl backdrop-blur lg:left-[280px]">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary"><CheckCheck className="h-4 w-4" />Duyệt tất cả mục tin cậy cao</Button>
          <Button variant="danger" onClick={() => setRejectOpen(true)}><XCircle className="h-4 w-4" />Đánh dấu cần chấm lại</Button>
          <Button><Save className="h-4 w-4" />Lưu điểm cuối cùng</Button>
        </div>
      </div>
      <RejectSubmissionModal open={rejectOpen} onClose={() => setRejectOpen(false)} onConfirm={() => setRejected(true)} />
    </div>
  )
}
