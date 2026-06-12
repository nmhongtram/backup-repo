import type { ReactNode } from 'react'
import { Inbox } from 'lucide-react'
import { Button } from './Button'

export function EmptyState({ title, description, action, icon }: { title: string; description: string; action?: string; icon?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-6 py-10 text-center">
      <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-white text-slate-400 shadow-sm">
        {icon ?? <Inbox className="h-6 w-6" />}
      </div>
      <h3 className="mt-4 font-bold text-slate-950">{title}</h3>
      <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">{description}</p>
      {action ? <Button className="mt-5" variant="secondary">{action}</Button> : null}
    </div>
  )
}
