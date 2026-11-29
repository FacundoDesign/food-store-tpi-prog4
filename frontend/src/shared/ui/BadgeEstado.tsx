import type { EstadoPedido } from '../../features/pedidos/types'
import { ETIQUETA_ESTADO } from '../../features/pedidos/types'

const COLORES_ESTADO: Record<EstadoPedido, string> = {
  PENDIENTE: 'bg-amber-100 text-amber-800',
  EN_PREPARACION: 'bg-blue-100 text-blue-800',
  ENTREGADO: 'bg-green-100 text-green-800',
  CANCELADO: 'bg-stone-200 text-stone-700',
}

export function BadgeEstado({ estado }: { estado: EstadoPedido }) {
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${COLORES_ESTADO[estado]}`}>
      {ETIQUETA_ESTADO[estado]}
    </span>
  )
}
