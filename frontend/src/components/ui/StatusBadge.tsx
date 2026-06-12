import type { BadgeTone } from './Badge'
import { Badge } from './Badge'

const toneByText: Array<[string, BadgeTone]> = [
  ['Đã', 'green'],
  ['Sẵn', 'green'],
  ['Chờ', 'yellow'],
  ['Đang', 'yellow'],
  ['thấp', 'yellow'],
  ['mờ', 'red'],
  ['Lỗi', 'red'],
  ['Từ chối', 'red'],
  ['Cần', 'red'],
]

export function StatusBadge({ children }: { children: string }) {
  const tone = toneByText.find(([keyword]) => children.includes(keyword))?.[1] ?? 'slate'
  return <Badge tone={tone}>{children}</Badge>
}
