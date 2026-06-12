import { FileCheck2, FileUp } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'

export function RubricUploadBox() {
  return (
    <div className="rounded-2xl border-2 border-dashed border-brand-200 bg-brand-50/60 p-8 text-center transition hover:border-brand-300 hover:bg-brand-50">
      <FileUp className="mx-auto h-10 w-10 text-brand-600" />
      <h3 className="mt-3 font-semibold text-slate-900">Tải file rubric, đáp án hoặc thang điểm</h3>
      <p className="mt-1 text-sm text-slate-500">Hỗ trợ PDF, DOCX, XLSX, PNG, JPG. GradeMind sẽ đọc và tạo bảng tiêu chí dự kiến.</p>
      <label className="mt-4 inline-flex">
        <input className="sr-only" type="file" accept=".pdf,.docx,.xlsx,.png,.jpg,.jpeg" />
        <Button type="button" variant="secondary">
          <FileUp className="h-4 w-4" />
          Chọn file rubric
        </Button>
      </label>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        <Badge tone="blue"><FileCheck2 className="mr-1 h-3 w-3" />rubric-dai-so.pdf</Badge>
        <Badge tone="green">Đã phân tích</Badge>
        <Badge tone="yellow">Cần xem lại 1 dòng</Badge>
      </div>
    </div>
  )
}
