import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { Textarea } from '@/components/ui/Textarea'

const reasons = ['Ảnh mờ', 'OCR sai nhiều', 'AI chấm chưa đúng', 'Cách giải khác cần xem', 'Khác']

export function RejectSubmissionModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal open={open} title="Đánh dấu cần chấm lại" onClose={onClose}>
      <div className="space-y-4">
        <div className="grid gap-2">
          {reasons.map((reason) => (
            <label key={reason} className="flex items-center gap-2 rounded-lg border border-slate-200 p-3 text-sm">
              <input type="radio" name="reject-reason" />
              {reason}
            </label>
          ))}
        </div>
        <Textarea placeholder="Ghi chú thêm cho lần chấm lại..." />
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>Hủy</Button>
          <Button variant="danger" onClick={onClose}>Chuyển vào Cần chấm lại</Button>
        </div>
      </div>
    </Modal>
  )
}
