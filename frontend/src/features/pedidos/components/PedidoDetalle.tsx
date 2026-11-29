import { BadgeEstado } from '../../../shared/components'
import { formatFecha, formatMoney } from '../../../shared/lib'
import type { Pedido } from '../types'

export function PedidoDetalle({ pedido }: { pedido: Pedido }) {
  return (
    <div className="rounded-xl border border-stone-200 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">Pedido #{pedido.id}</h2>
        <BadgeEstado estado={pedido.estado} />
      </div>
      <dl className="mt-3 grid gap-1 text-sm text-stone-600 sm:grid-cols-2">
        <div>
          <dt className="inline font-medium">Fecha: </dt>
          <dd className="inline">{formatFecha(pedido.created_at)}</dd>
        </div>
        <div>
          <dt className="inline font-medium">Pago: </dt>
          <dd className="inline">{pedido.forma_pago === 'EFECTIVO' ? 'Efectivo' : 'Transferencia'}</dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="inline font-medium">Entrega en: </dt>
          <dd className="inline">{pedido.direccion_entrega}</dd>
        </div>
        {pedido.notas && (
          <div className="sm:col-span-2">
            <dt className="inline font-medium">Notas: </dt>
            <dd className="inline">{pedido.notas}</dd>
          </div>
        )}
      </dl>
      <table className="mt-4 w-full text-sm">
        <thead className="text-left text-xs uppercase text-stone-500">
          <tr>
            <th scope="col" className="py-2">Producto</th>
            <th scope="col" className="py-2 text-right">Cant.</th>
            <th scope="col" className="py-2 text-right">Precio</th>
            <th scope="col" className="py-2 text-right">Subtotal</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-100">
          {pedido.items.map((i) => (
            <tr key={i.producto_id}>
              <td className="py-2">{i.nombre_producto}</td>
              <td className="py-2 text-right">{i.cantidad}</td>
              <td className="py-2 text-right">{formatMoney(i.precio_unitario)}</td>
              <td className="py-2 text-right">{formatMoney(i.subtotal)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="border-t border-stone-300 font-bold">
            <td colSpan={3} className="py-2 text-right">Total</td>
            <td className="py-2 text-right">{formatMoney(pedido.total)}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  )
}
