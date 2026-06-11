import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { Textarea } from '@/components/ui/Textarea'

export function RegradeRequestModal({ open, onClose, question = 'Câu 1b', score = 1.25 }: { open: boolean; onClose: () => void; question?: string; score?: number }) {
  return (
    <Modal open={open} title="Gửi yêu cầu phúc khảo" onClose={onClose}>
      <div className="space-y-4">
        <div className="grid gap-3 rounded-lg bg-slate-50 p-4 text-sm">
          <div className="flex justify-between"><span className="text-slate-500">Câu/ý</span><strong>{question}</strong></div>
          <div className="flex justify-between"><span className="text-slate-500">Điểm hiện tại</span><strong>{score} điểm</strong></div>
        </div>
        <Textarea placeholder="Nhập lý do em muốn giáo viên xem lại câu này..." />
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>Hủy</Button>
          <Button onClick={onClose}>Gửi yêu cầu</Button>
        </div>
      </div>
    </Modal>
  )
}
