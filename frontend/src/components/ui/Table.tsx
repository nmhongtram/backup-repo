import type { ReactNode, HTMLAttributes } from 'react'
import { cn } from '@/utils/cn'

export function Table({ children }: { children: ReactNode }) {
  return <div className="overflow-x-auto rounded-xl border border-slate-100"><table className="min-w-full divide-y divide-slate-100 text-sm">{children}</table></div>
}

export function Th({ children }: { children: ReactNode }) {
  return <th className="bg-slate-50/80 px-4 py-3 text-left text-xs font-bold uppercase tracking-wide text-slate-500">{children}</th>
}

export function Td({ children }: { children: ReactNode }) {
  return <td className="px-4 py-3 text-slate-700">{children}</td>
}

export function Tr({ className, children, ...props }: HTMLAttributes<HTMLTableRowElement> & { children: ReactNode }) {
  return <tr className={cn('transition-colors hover:bg-brand-50/40', className)} {...props}>{children}</tr>
}
