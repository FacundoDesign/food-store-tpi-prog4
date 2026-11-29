import type { ReactNode } from 'react'

export function EstadoVacio({ titulo, children }: { titulo: string; children?: ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-stone-300 bg-white px-6 py-12 text-center">
      <p className="text-lg font-semibold text-stone-800">{titulo}</p>
      {children && <div className="mt-2 text-sm text-stone-500">{children}</div>}
    </div>
  )
}
