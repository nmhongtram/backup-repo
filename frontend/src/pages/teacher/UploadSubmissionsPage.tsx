import { Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { FileDropzone } from '@/components/upload/FileDropzone'
import { UploadFileList } from '@/components/upload/UploadFileList'
import { routes } from '@/constants/routes'

export function UploadSubmissionsPage() {
  return (
    <div className="page-shell space-y-6">
      <FileDropzone />
      <UploadFileList />
      <div className="flex justify-end"><Link to={routes.teacherOcrReview}><Button><Sparkles className="h-4 w-4" />Bắt đầu chấm AI</Button></Link></div>
    </div>
  )
}
