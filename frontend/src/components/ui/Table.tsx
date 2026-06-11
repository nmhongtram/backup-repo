import type { ReactNode } from 'react'

export function Table({ children }: { children: ReactNode }) {
  return <div className="overflow-x-auto"><table className="min-w-full divide-y divide-slate-100 text-sm">{children}</table></div>
}

export function Th({ children }: { children: ReactNode }) {
  return <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wide text-slate-500">{children}</th>
}

export function Td({ children }: { children: ReactNode }) {
  return <td className="px-4 py-3 text-slate-700">{children}</td>
}
