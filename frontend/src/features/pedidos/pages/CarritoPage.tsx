import { Link, useNavigate } from 'react-router-dom'
import { useProductosVigentes } from '../../productos'
import { Button, EstadoVacio, PageTitle } from '../../../shared/components'
import { formatMoney } from '../../../shared/lib'
import { useCartStore } from '../../../store'

export function CarritoPage() {
  const items = useCartStore((s) => s.items)
  const { cambiarCantidad, quitar, vaciar } = useCartStore.getState()
  const navigate = useNavigate()
  const vigentes = useProductosVigentes(items.map((i) => i.producto_id))

  if (items.length === 0) {
    return (
      <EstadoVacio titulo="Tu carrito está vacío">
        <Link to="/" className="font-medium text-brand-700 hover:underline">
          Elegí algo rico del menú
        </Link>
      </EstadoVacio>
    )
  }

  const filas = items.map((item, idx) => {
    const p = vigentes[idx]?.data
    const cargando = vigentes[idx]?.isPending ?? true
    const noVendible = !cargando && (p === null || p === undefined || !p.disponible || p.stock < 1)
    const precio = p?.precio_base ?? item.precio_unitario
    const tope = p?.stock ?? Infinity
    const excede = !cargando && p != null && item.cantidad > p.stock
    return { item, precio, tope, noVendible, excede, cargando }
  })
  const hayProblemas = filas.some((f) => f.noVendible || f.excede)
  const estimado = filas.reduce((acc, f) => acc + f.precio * f.item.cantidad, 0)

  return (
    <section className="mx-auto max-w-3xl">
      <PageTitle acciones={<Button variante="fantasma" onClick={vaciar}>Vaciar carrito</Button>}>
        Tu carrito
      </PageTitle>
      <ul className="space-y-3">
        {filas.map(({ item, precio, tope, noVendible, excede }) => (
          <li key={item.producto_id} className="rounded-xl border border-stone-200 bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-semibold">{item.nombre}</p>
                <p className="text-sm text-stone-500">{formatMoney(precio)} c/u</p>
              </div>
              <div className="flex items-center gap-2">
                <label htmlFor={`cant-${item.producto_id}`} className="sr-only">
                  Cantidad de {item.nombre}
                </label>
                <input
                  id={`cant-${item.producto_id}`}
                  type="number"
                  min={1}
                  max={Number.isFinite(tope) ? tope : undefined}
                  value={item.cantidad}
                  onChange={(e) => cambiarCantidad(item.producto_id, Math.max(1, Math.floor(Number(e.target.value)) || 1))}
                  className="w-20 rounded-lg border border-stone-300 px-2 py-1 text-right"
                />
                <span className="w-24 text-right font-bold">{formatMoney(precio * item.cantidad)}</span>
                <Button variante="fantasma" aria-label={`Quitar ${item.nombre}`} onClick={() => quitar(item.producto_id)}>
                  ✕
                </Button>
              </div>
            </div>
            {noVendible && (
              <p role="alert" className="mt-2 text-sm text-red-700">
                Este producto ya no está disponible. Quitalo para continuar.
              </p>
            )}
            {excede && !noVendible && (
              <p role="alert" className="mt-2 text-sm text-red-700">
                Solo quedan {Number.isFinite(tope) ? tope : 0} unidades. Ajustá la cantidad.
              </p>
            )}
          </li>
        ))}
      </ul>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white p-4 shadow-sm">
        <div>
          <p className="text-sm text-stone-500">Total estimado (el total final lo confirma el servidor)</p>
          <p className="text-2xl font-bold">{formatMoney(estimado)}</p>
        </div>
        <Button disabled={hayProblemas} onClick={() => navigate('/checkout')}>
          Continuar al pago
        </Button>
      </div>
    </section>
  )
}
