import { Textarea } from '@/components/ui/Textarea'

export function FeedbackEditor({ value }: { value: string }) {
  return <Textarea className="min-h-20" defaultValue={value} />
}
