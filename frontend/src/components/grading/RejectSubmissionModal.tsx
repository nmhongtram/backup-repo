import { AlertTriangle } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { Textarea } from '@/components/ui/Textarea'

const reasons = ['Ảnh mờ / chất lượng thấp', 'OCR sai nhiều', 'AI chấm chưa đúng', 'Cách giải khác cần giáo viên xem', 'Khác']

export function RejectSubmissionModal({ open, onClose, onConfirm }: { open: boolean; onClose: () => void; onConfirm?: () => void }) {
  const confirm = () => {
    onConfirm?.()
    onClose()
  }

  return (
    <Modal open={open} title="Đánh dấu bài này cần chấm lại?" onClose={onClose}>
      <div className="space-y-5">
        <div className="flex gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
          <p>Bài sẽ chuyển sang hàng đợi cần chấm lại. Điểm hiện tại chưa được công bố cho học sinh.</p>
        </div>
        <div className="grid gap-2">
          {reasons.map((reason, index) => (
            <label key={reason} className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 text-sm transition hover:border-brand-200 hover:bg-brand-50/40">
              <input type="radio" name="reject-reason" defaultChecked={index === 0} />
              {reason}
            </label>
          ))}
        </div>
        <Textarea placeholder="Ghi chú thêm cho lần chấm lại..." />
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>Hủy</Button>
          <Button variant="danger" onClick={confirm}>Đánh dấu cần chấm lại</Button>
        </div>
      </div>
    </Modal>
  )
}
