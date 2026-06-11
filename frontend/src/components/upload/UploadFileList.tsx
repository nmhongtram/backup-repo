import { Badge } from '@/components/ui/Badge'
import { Progress } from '@/components/ui/Progress'
import { submissionStatus } from '@/constants/status'
import { students, submissions } from '@/data/mockData'
import { StudentAssignDropdown } from './StudentAssignDropdown'

export function UploadFileList() {
  return (
    <div className="space-y-3">
      {submissions.map((file) => {
        const student = students.find((item) => item.id === file.studentId)
        const tone = file.status === 'blurry' || file.status === 'error' ? 'red' : file.status === 'ocr' ? 'yellow' : 'green'
        return (
          <div key={file.id} className="grid gap-3 rounded-lg border border-slate-200 bg-white p-4 sm:grid-cols-[1.3fr_1fr_1fr] sm:items-center">
            <div>
              <p className="font-semibold text-slate-900">{file.filename}</p>
              <p className="text-sm text-slate-500">{student?.name}</p>
              <div className="mt-2"><Progress value={file.progress} /></div>
            </div>
            <StudentAssignDropdown value={file.studentId} />
            <Badge tone={tone}>{submissionStatus[file.status]}</Badge>
          </div>
        )
      })}
    </div>
  )
}
