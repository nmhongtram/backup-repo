import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { Textarea } from '@/components/ui/Textarea'
import { regradeRequests } from '@/data/mockData'

export function StudentRegradePage() {
  return (
    <div className="page-shell grid gap-6 lg:grid-cols-[1fr_380px]">
      <Card><CardHeader><h1 className="font-bold">Gửi yêu cầu phúc khảo</h1></CardHeader><CardContent className="space-y-4"><select className="h-10 w-full rounded-lg border border-slate-200 px-3"><option>Câu 1b - 1.25 điểm</option><option>Câu 2 - 1.75 điểm</option></select><Textarea placeholder="Nhập lý do cần xem lại..." /><Button>Gửi yêu cầu</Button></CardContent></Card>
      <Card><CardHeader><h2 className="font-bold">Trạng thái phúc khảo</h2></CardHeader><CardContent className="space-y-3">{regradeRequests.map((item) => <div key={item.id} className="rounded-lg border border-slate-200 p-3"><div className="flex justify-between gap-2"><strong>{item.question}</strong><Badge tone={item.status === 'pending' ? 'yellow' : item.status === 'updated' ? 'green' : item.status === 'rejected' ? 'red' : 'blue'}>{item.status === 'pending' ? 'Chờ xử lý' : item.status === 'replied' ? 'Giáo viên đã phản hồi' : item.status === 'updated' ? 'Đã cập nhật điểm' : 'Từ chối'}</Badge></div><p className="mt-2 text-sm text-slate-500">{item.reason}</p></div>)}</CardContent></Card>
    </div>
  )
}
