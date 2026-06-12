import { FileText, RotateCcw, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Progress } from '@/components/ui/Progress'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { Table, Td, Th, Tr } from '@/components/ui/Table'
import { submissionStatus } from '@/constants/status'
import { students, submissions } from '@/data/mockData'
import { StudentAssignDropdown } from './StudentAssignDropdown'

export function UploadFileList() {
  return (
    <Table>
      <thead><tr><Th>File</Th><Th>Kích thước</Th><Th>Gán học sinh</Th><Th>Tiến trình</Th><Th>Trạng thái</Th><Th>Thao tác</Th></tr></thead>
      <tbody className="divide-y divide-slate-100">
        {submissions.map((file, index) => {
          const student = students.find((item) => item.id === file.studentId)
          return (
            <Tr key={file.id} className={file.status === 'blurry' ? 'bg-rose-50/50 hover:bg-rose-50' : undefined}>
              <Td>
                <div className="flex items-center gap-3">
                  <div className="grid h-10 w-10 place-items-center rounded-xl bg-slate-100 text-slate-600"><FileText className="h-5 w-5" /></div>
                  <div>
                    <p className="font-semibold text-slate-900">{file.filename}</p>
                    <p className="text-xs text-slate-500">{student?.name}</p>
                  </div>
                </div>
              </Td>
              <Td>{(1.4 + index * 0.7).toFixed(1)} MB</Td>
              <Td><StudentAssignDropdown value={file.studentId} /></Td>
              <Td><div className="min-w-32"><Progress value={file.progress} /></div></Td>
              <Td><StatusBadge>{submissionStatus[file.status]}</StatusBadge></Td>
              <Td>
                <div className="flex gap-1">
                  <Button variant="ghost" className="h-8 w-8 px-0" aria-label="Tải lại"><RotateCcw className="h-4 w-4" /></Button>
                  <Button variant="ghost" className="h-8 w-8 px-0 text-rose-600" aria-label="Xóa file"><Trash2 className="h-4 w-4" /></Button>
                </div>
              </Td>
            </Tr>
          )
        })}
      </tbody>
    </Table>
  )
}
