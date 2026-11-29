import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button, EstadoVacio, EstadoError, BadgeEstado, PageTitle, Paginacion, Spinner } from '../../../shared/components'
import { handleApiError } from '../../../shared/api'
import { formatFecha, formatMoney } from '../../../shared/lib'
import { useCancelarPedido, usePedidos } from '../hooks/usePedidos'

const LIMIT = 10

export function MisPedidosPage() {
  const [skip, setSkip] = useState(0)
  const pedidos = usePedidos(skip, LIMIT)
  const cancelar = useCancelarPedido()

  return (
    <section>
      <PageTitle>Mis pedidos</PageTitle>
      {cancelar.isError && <EstadoError mensaje={handleApiError(cancelar.error)} />}
      {pedidos.isPending ? (
        <Spinner />
      ) : pedidos.isError ? (
        <EstadoError mensaje={handleApiError(pedidos.error)} />
      ) : pedidos.data.items.length === 0 ? (
        <EstadoVacio titulo="Todavía no hiciste pedidos">
          <Link to="/" className="font-medium text-brand-700 hover:underline">
            Mirá el menú
          </Link>
        </EstadoVacio>
      ) : (
        <>
          <ul className="space-y-3">
            {pedidos.data.items.map((p) => (
              <li
                key={p.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white p-4"
              >
                <div>
                  <Link to={`/mis-pedidos/${p.id}`} className="font-semibold text-brand-700 hover:underline">
                    Pedido #{p.id}
                  </Link>
                  <p className="text-sm text-stone-500">{formatFecha(p.created_at)}</p>
                </div>
                <BadgeEstado estado={p.estado} />
                <span className="font-bold">{formatMoney(p.total)}</span>
                {p.estado === 'PENDIENTE' && (
                  <Button
                    variante="peligro"
                    disabled={cancelar.isPending}
                    onClick={() => {
                      if (window.confirm(`¿Cancelar el pedido #${p.id}?`)) cancelar.mutate(p.id)
                    }}
                  >
                    Cancelar
                  </Button>
                )}
              </li>
            ))}
          </ul>
          <Paginacion skip={skip} limit={LIMIT} total={pedidos.data.total} onChange={setSkip} />
        </>
      )}
    </section>
  )
}
