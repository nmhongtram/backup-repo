import { Badge } from './Badge'

export function ConfidenceBadge({ value }: { value: number }) {
  const tone = value >= 80 ? 'green' : value >= 50 ? 'yellow' : 'red'
  return <Badge tone={tone}>{value}% tin cậy</Badge>
}
