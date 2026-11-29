import { Button } from '../../../shared/components'
import { formatMoney } from '../../../shared/lib'
import type { Producto } from '../types'
import { useCartStore } from '../../../store'

export function ProductoCard({ producto }: { producto: Producto }) {
  const agregar = useCartStore((s) => s.agregar)
  const enCarrito = useCartStore((s) => s.items.find((i) => i.producto_id === producto.id)?.cantidad ?? 0)
  const vendible = producto.disponible && producto.stock > 0
  const tope = enCarrito >= producto.stock

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm">
      <div className="flex h-36 items-center justify-center bg-brand-50 text-5xl" aria-hidden="true">
        {producto.imagen_url ? (
          <img src={producto.imagen_url} alt="" className="h-full w-full object-cover" />
        ) : (
          '🍽️'
        )}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs font-medium uppercase text-brand-700">{producto.categoria.nombre}</p>
        <h3 className="mt-1 font-semibold">{producto.nombre}</h3>
        <p className="mt-1 flex-1 text-sm text-stone-500">{producto.descripcion}</p>
        <div className="mt-3 flex items-center justify-between">
          <span className="text-lg font-bold">{formatMoney(producto.precio_base)}</span>
          {vendible ? (
            <span className="text-xs text-stone-500">Stock: {producto.stock}</span>
          ) : (
            <span className="rounded bg-stone-200 px-2 py-0.5 text-xs font-medium">Sin stock</span>
          )}
        </div>
        <Button
          className="mt-3"
          disabled={!vendible || tope}
          onClick={() =>
            agregar(
              {
                producto_id: producto.id,
                nombre: producto.nombre,
                precio_unitario: producto.precio_base,
                imagen_url: producto.imagen_url,
              },
              producto.stock,
            )
          }
        >
          {!vendible ? 'No disponible' : tope ? 'Máximo en el carrito' : 'Agregar al carrito'}
        </Button>
      </div>
    </article>
  )
}

