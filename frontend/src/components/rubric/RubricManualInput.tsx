import { Textarea } from '@/components/ui/Textarea'

export function RubricManualInput() {
  return (
    <Textarea
      className="min-h-56"
      defaultValue={'Câu 1a (2 điểm): chuyển vế đúng 1 điểm, tính nghiệm đúng 1 điểm. Sai dấu khi chuyển vế trừ 0.5-1 điểm.\nCâu 1b (2 điểm): nêu điều kiện xác định 0.75 điểm, rút gọn đúng 1.25 điểm.\nCâu 2 (3 điểm): áp dụng đúng hằng đẳng thức 1.5 điểm, biến đổi và kết luận đúng 1.5 điểm.'}
      placeholder="Ví dụ: Câu 1a 2 điểm. Chuyển vế đúng 1 điểm, tính nghiệm đúng 1 điểm. Sai dấu trừ 0.5 điểm..."
    />
  )
}
