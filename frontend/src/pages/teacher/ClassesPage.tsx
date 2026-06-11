import { Plus, Upload } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Table, Td, Th } from '@/components/ui/Table'
import { classes, students } from '@/data/mockData'

export function ClassesPage() {
  return (
    <div className="page-shell grid gap-6 xl:grid-cols-[320px_1fr]">
      <Card>
        <CardHeader><div className="flex items-center justify-between"><h2 className="font-bold">Danh sách lớp</h2><Button className="h-9"><Plus className="h-4 w-4" />Thêm</Button></div></CardHeader>
        <CardContent className="space-y-3">
          {classes.map((item) => <div key={item.id} className="rounded-lg border border-slate-200 p-4"><p className="font-bold text-slate-950">{item.name}</p><p className="text-sm text-slate-500">{item.grade} · {item.studentCount} học sinh</p></div>)}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="font-bold">Học sinh lớp 10A1</h2>
            <div className="flex gap-2"><Input placeholder="Tìm kiếm học sinh" /><Button variant="secondary"><Upload className="h-4 w-4" />Import Excel</Button></div>
          </div>
        </CardHeader>
        <CardContent>
          <Table><thead><tr><Th>Mã HS</Th><Th>Họ tên</Th><Th>Email</Th><Th>Lớp</Th></tr></thead><tbody className="divide-y divide-slate-100">
            {students.map((student) => <tr key={student.id}><Td>{student.code}</Td><Td>{student.name}</Td><Td>{student.email}</Td><Td>{classes.find((c) => c.id === student.classId)?.name}</Td></tr>)}
          </tbody></Table>
        </CardContent>
      </Card>
    </div>
  )
}
