import { useState } from 'react'
import { EstadoVacio, EstadoError, PageTitle, Paginacion, Skeleton } from '../../../shared/components'
import { handleApiError } from '../../../shared/api'
import { useCategorias } from '../../categorias'
import { useProductos } from '../hooks/useProductos'
import { ProductoCard } from '../components/ProductoCard'

const LIMIT = 8

export function CatalogoPage() {
  const [texto, setTexto] = useState('')
  const [search, setSearch] = useState('')
  const [categoriaId, setCategoriaId] = useState<number | undefined>()
  const [skip, setSkip] = useState(0)

  const categorias = useCategorias()
  const productos = useProductos({ skip, limit: LIMIT, search: search || undefined, categoria_id: categoriaId })

  return (
    <section>
      <PageTitle>Nuestro menú</PageTitle>
      <form
        role="search"
        className="mb-4 flex flex-wrap gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          setSkip(0)
          setSearch(texto.trim())
        }}
      >
        <label htmlFor="buscar" className="sr-only">
          Buscar por nombre
        </label>
        <input
          id="buscar"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="Buscar por nombre…"
          className="min-w-0 flex-1 rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm"
        />
        <button className="rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-white">Buscar</button>
      </form>

      <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Filtrar por categoría">
        {[{ id: undefined, nombre: 'Todas' }, ...(categorias.data ?? [])].map((c) => (
          <button
            key={c.id ?? 'todas'}
            aria-pressed={categoriaId === c.id}
            onClick={() => {
              setSkip(0)
              setCategoriaId(c.id)
            }}
            className={`rounded-full border px-3 py-1 text-sm ${
              categoriaId === c.id
                ? 'border-brand-600 bg-brand-600 text-white'
                : 'border-stone-300 bg-white hover:bg-stone-100'
            }`}
          >
            {c.nombre}
          </button>
        ))}
      </div>

      {productos.isError ? (
        <EstadoError mensaje={handleApiError(productos.error)} />
      ) : productos.isPending ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-busy="true">
          {Array.from({ length: LIMIT }, (_, i) => (
            <Skeleton key={i} />
          ))}
        </div>
      ) : productos.data.items.length === 0 ? (
        <EstadoVacio titulo="No encontramos productos">Probá con otra búsqueda o categoría.</EstadoVacio>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {productos.data.items.map((p) => (
              <ProductoCard key={p.id} producto={p} />
            ))}
          </div>
          <Paginacion skip={skip} limit={LIMIT} total={productos.data.total} onChange={setSkip} />
        </>
      )}
    </section>
  )
}
