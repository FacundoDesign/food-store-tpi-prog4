import { Button } from '../ui'

interface PaginacionProps {
  skip: number
  limit: number
  total: number
  onChange: (skip: number) => void
}

/** Paginación del lado del servidor (skip/limit). */
export function Paginacion({ skip, limit, total, onChange }: PaginacionProps) {
  if (total <= limit) return null
  const pagina = Math.floor(skip / limit) + 1
  const paginas = Math.ceil(total / limit)
  return (
    <nav aria-label="Paginación" className="mt-6 flex items-center justify-center gap-4">
      <Button variante="secundario" disabled={skip === 0} onClick={() => onChange(Math.max(0, skip - limit))}>
        Anterior
      </Button>
      <span className="text-sm text-stone-600">
        Página {pagina} de {paginas}
      </span>
      <Button variante="secundario" disabled={skip + limit >= total} onClick={() => onChange(skip + limit)}>
        Siguiente
      </Button>
    </nav>
  )
}
