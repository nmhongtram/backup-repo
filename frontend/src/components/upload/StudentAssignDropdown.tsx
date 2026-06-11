import { students } from '@/data/mockData'

export function StudentAssignDropdown({ value }: { value?: string }) {
  return (
    <select className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm" defaultValue={value}>
      {students.map((student) => <option key={student.id} value={student.id}>{student.name}</option>)}
    </select>
  )
}
