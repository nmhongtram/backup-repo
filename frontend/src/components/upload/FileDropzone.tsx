import { FileImage, UploadCloud } from 'lucide-react'

export function FileDropzone() {
  return (
    <div className="rounded-2xl border-2 border-dashed border-brand-200 bg-white p-10 text-center shadow-soft transition hover:border-brand-300 hover:bg-brand-50/40">
      <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-brand-50 text-brand-700">
        <UploadCloud className="h-8 w-8" />
      </div>
      <h2 className="mt-4 text-lg font-bold text-slate-950">Kéo thả ảnh hoặc PDF bài làm vào đây</h2>
      <p className="mx-auto mt-2 max-w-xl text-sm text-slate-500">Có thể tải nhiều file cùng lúc. Hỗ trợ PDF, PNG, JPG; giáo viên sẽ gán học sinh trước khi bắt đầu chấm.</p>
      <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-600">
        <FileImage className="h-4 w-4" />
        Tối đa 25MB mỗi file
      </div>
    </div>
  )
}
