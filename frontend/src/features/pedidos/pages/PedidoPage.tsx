import { Link, useParams } from 'react-router-dom'
import { Button, EstadoError, Spinner } from '../../../shared/components'
import { handleApiError } from '../../../shared/api'
import { useCancelarPedido, usePedido } from '../hooks/usePedidos'
import { PedidoDetalle } from '../components/PedidoDetalle'

export function PedidoPage() {
  const id = Number(useParams().id)
  const pedido = usePedido(id)
  const cancelar = useCancelarPedido()

  return (
    <section className="mx-auto max-w-2xl space-y-4">
      <Link to="/mis-pedidos" className="text-sm text-brand-700 hover:underline">
        ← Volver a mis pedidos
      </Link>
      {pedido.isPending ? (
        <Spinner />
      ) : pedido.isError ? (
        <EstadoError mensaje={handleApiError(pedido.error)} />
      ) : (
        <>
          <PedidoDetalle pedido={pedido.data} />
          {cancelar.isError && <EstadoError mensaje={handleApiError(cancelar.error)} />}
          {pedido.data.estado === 'PENDIENTE' && (
            <Button
              variante="peligro"
              disabled={cancelar.isPending}
              onClick={() => {
                if (window.confirm('¿Cancelar este pedido?')) cancelar.mutate(id)
              }}
            >
              Cancelar pedido
            </Button>
          )}
        </>
      )}
    </section>
  )
}
