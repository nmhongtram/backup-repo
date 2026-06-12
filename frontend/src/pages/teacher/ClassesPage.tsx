import { Plus, Search, Upload } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { Input } from '@/components/ui/Input'
import { PageHeader } from '@/components/ui/PageHeader'
import { Table, Td, Th, Tr } from '@/components/ui/Table'
import { classes, students } from '@/data/mockData'
import { cn } from '@/utils/cn'

export function ClassesPage() {
  const [selectedClassId, setSelectedClassId] = useState(classes[0]?.id ?? '')
  const [query, setQuery] = useState('')
  const selectedClass = classes.find((item) => item.id === selectedClassId) ?? classes[0]
  const filteredStudents = useMemo(() => {
    return students
      .filter((student) => student.classId === selectedClass?.id)
      .filter((student) => student.name.toLowerCase().includes(query.toLowerCase()) || student.code.toLowerCase().includes(query.toLowerCase()))
  }, [query, selectedClass?.id])

  return (
    <div className="page-shell space-y-6">
      <PageHeader
        title="Quản lý lớp"
        subtitle="Theo dõi danh sách lớp và học sinh trước khi gán bài nộp."
        actions={<><Button variant="secondary"><Upload className="h-4 w-4" />Nhập học sinh từ Excel</Button><Button><Plus className="h-4 w-4" />Thêm lớp mới</Button></>}
      />
      <div className="grid gap-6 xl:grid-cols-[340px_1fr]">
        <Card>
          <CardHeader><h2 className="font-bold text-slate-950">Danh sách lớp</h2></CardHeader>
          <CardContent className="space-y-3">
            {classes.map((item) => (
              <button
                key={item.id}
                onClick={() => setSelectedClassId(item.id)}
                className={cn('w-full rounded-2xl border p-4 text-left transition hover:border-brand-200 hover:bg-brand-50/50', selectedClass?.id === item.id ? 'border-brand-300 bg-brand-50 shadow-sm' : 'border-slate-200 bg-white')}
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="font-bold text-slate-950">{item.name}</p>
                  <Badge tone="blue">{item.studentCount}</Badge>
                </div>
                <p className="mt-1 text-sm text-slate-500">{item.grade} · {item.teacherName}</p>
              </button>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 className="font-bold text-slate-950">Học sinh {selectedClass?.name}</h2>
                <p className="mt-1 text-sm text-slate-500">{filteredStudents.length} học sinh đang hiển thị</p>
              </div>
              <div className="relative w-full lg:w-80">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input className="pl-9" placeholder="Tìm theo tên hoặc mã học sinh" value={query} onChange={(event) => setQuery(event.target.value)} />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {filteredStudents.length > 0 ? (
              <Table>
                <thead><tr><Th>Mã HS</Th><Th>Họ tên</Th><Th>Email</Th><Th>Lớp</Th></tr></thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredStudents.map((student) => (
                    <Tr key={student.id}>
                      <Td><span className="font-semibold text-slate-900">{student.code}</span></Td>
                      <Td>{student.name}</Td>
                      <Td>{student.email}</Td>
                      <Td>{selectedClass?.name}</Td>
                    </Tr>
                  ))}
                </tbody>
              </Table>
            ) : (
              <EmptyState title="Chưa có học sinh phù hợp" description="Thử đổi từ khóa tìm kiếm hoặc nhập danh sách học sinh từ file Excel." action="Nhập từ Excel" />
            )}
            <div className="mt-4 flex items-center justify-between text-sm text-slate-500">
              <span>Trang 1 / 1</span>
              <div className="flex gap-2"><Button variant="secondary" className="h-9">Trước</Button><Button variant="secondary" className="h-9">Sau</Button></div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
