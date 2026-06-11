import { FileUp } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'

export function RubricUploadBox() {
  return (
    <div className="rounded-lg border-2 border-dashed border-brand-200 bg-brand-50/60 p-6 text-center">
      <FileUp className="mx-auto h-10 w-10 text-brand-600" />
      <h3 className="mt-3 font-semibold text-slate-900">Tải file rubric, đáp án hoặc thang điểm</h3>
      <p className="mt-1 text-sm text-slate-500">Hỗ trợ PDF, DOCX, XLSX, PNG, JPG. GradeMind sẽ đọc và tạo bảng tiêu chí dự kiến.</p>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        <Badge tone="blue">Đang đọc file</Badge>
        <Badge tone="green">Đã phân tích</Badge>
        <Badge tone="yellow">Cần xem lại</Badge>
      </div>
    </div>
  )
}
