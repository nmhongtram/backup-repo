import { Button } from '@/components/ui/Button'
import { Textarea } from '@/components/ui/Textarea'

export function RubricManualInput() {
  return (
    <div className="space-y-3">
      <Textarea
        className="min-h-[240px]"
        defaultValue={'Câu 1a (2 điểm): chuyển vế đúng 1 điểm, tính nghiệm đúng 1 điểm. Sai dấu khi chuyển vế trừ 0.5-1 điểm.\nCâu 1b (2 điểm): nêu điều kiện xác định 0.75 điểm, rút gọn đúng 1.25 điểm.\nCâu 2 (3 điểm): áp dụng đúng hằng đẳng thức 1.5 điểm, biến đổi và kết luận đúng 1.5 điểm.'}
        placeholder="VD: Câu 1a (2 điểm): Gọi ẩn đúng 0.5đ, lập phương trình đúng 0.5đ, giải đúng 0.5đ, kết luận đúng 0.5đ. Trừ 0.25đ nếu thiếu điều kiện."
      />
      <div className="flex justify-end">
        <Button variant="secondary">Tạo bảng tiêu chí</Button>
      </div>
    </div>
  )
}
