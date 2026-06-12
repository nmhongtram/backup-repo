import { Sparkles, UploadCloud } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { PageHeader } from '@/components/ui/PageHeader'
import { Progress } from '@/components/ui/Progress'
import { FileDropzone } from '@/components/upload/FileDropzone'
import { UploadFileList } from '@/components/upload/UploadFileList'
import { routes } from '@/constants/routes'

export function UploadSubmissionsPage() {
  return (
    <div className="page-shell space-y-6">
      <PageHeader
        title="Tải bài làm"
        subtitle="Tải ảnh hoặc PDF, gán học sinh và kiểm tra chất lượng trước khi chấm."
        actions={<Link to={routes.teacherOcrReview}><Button><Sparkles className="h-4 w-4" />Bắt đầu chấm AI</Button></Link>}
      />
      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <FileDropzone />
        <Card>
          <CardContent>
            <div className="flex items-center gap-3">
              <div className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-700"><UploadCloud className="h-6 w-6" /></div>
              <div>
                <p className="text-sm text-slate-500">Tiến trình upload</p>
                <p className="text-2xl font-black text-slate-950">72%</p>
              </div>
            </div>
            <div className="mt-5"><Progress value={72} /></div>
            <p className="mt-3 text-sm text-slate-500">3/4 file đã sẵn sàng, 1 ảnh cần tải lại do quá mờ.</p>
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader><h2 className="font-bold text-slate-950">Danh sách file upload</h2></CardHeader>
        <CardContent><UploadFileList /></CardContent>
      </Card>
    </div>
  )
}
