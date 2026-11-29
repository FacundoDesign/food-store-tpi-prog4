import type { ReactNode } from 'react'

export function PageTitle({ children, acciones }: { children: ReactNode; acciones?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-2xl font-bold tracking-tight">{children}</h1>
      {acciones}
    </div>
  )
}
