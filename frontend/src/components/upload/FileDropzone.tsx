import { UploadCloud } from 'lucide-react'

export function FileDropzone() {
  return (
    <div className="rounded-lg border-2 border-dashed border-brand-200 bg-white p-10 text-center shadow-soft">
      <UploadCloud className="mx-auto h-12 w-12 text-brand-600" />
      <h2 className="mt-4 text-lg font-bold text-slate-950">Kéo thả ảnh hoặc PDF bài làm vào đây</h2>
      <p className="mt-2 text-sm text-slate-500">Có thể tải nhiều file cùng lúc. Giáo viên sẽ gán học sinh trước khi bắt đầu chấm.</p>
    </div>
  )
}
