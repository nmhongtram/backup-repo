import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { Textarea } from '@/components/ui/Textarea'

export function RegradeRequestModal({ open, onClose, onSubmit, question = 'Câu 1b', score = 1.25 }: { open: boolean; onClose: () => void; onSubmit?: () => void; question?: string; score?: number }) {
  const submit = () => {
    onSubmit?.()
    onClose()
  }

  return (
    <Modal open={open} title="Gửi yêu cầu phúc khảo" onClose={onClose}>
      <div className="space-y-4">
        <div className="grid gap-3 rounded-2xl bg-slate-50 p-4 text-sm">
          <div className="flex justify-between gap-4"><span className="text-slate-500">Câu/ý</span><strong>{question}</strong></div>
          <div className="flex justify-between gap-4"><span className="text-slate-500">Điểm hiện tại</span><strong>{score} điểm</strong></div>
        </div>
        <label className="block text-sm font-semibold text-slate-700">
          Lý do phúc khảo
          <Textarea className="mt-2" placeholder="Nhập lý do em muốn giáo viên xem lại câu này..." />
        </label>
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>Hủy</Button>
          <Button onClick={submit}>Gửi yêu cầu</Button>
        </div>
      </div>
    </Modal>
  )
}
