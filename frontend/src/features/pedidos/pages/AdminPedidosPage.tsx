import { useState } from 'react'
import type { ColumnDef } from '@tanstack/react-table'
import { PedidoDetalle } from '../components/PedidoDetalle'
import { useCambiarEstadoPedido, usePedidos } from '../hooks/usePedidos'
import { Button, DataTable, EstadoError, BadgeEstado, Modal, PageTitle, Spinner } from '../../../shared/components'
import { handleApiError } from '../../../shared/api'
import { formatFecha, formatMoney } from '../../../shared/lib'
import type { EstadoPedido, Pedido } from '../types'
import { ETIQUETA_ESTADO, TRANSICIONES } from '../types'

const ESTADOS: EstadoPedido[] = ['PENDIENTE', 'EN_PREPARACION', 'ENTREGADO', 'CANCELADO']

export function AdminPedidosPage() {
  const [estado, setEstado] = useState<EstadoPedido | ''>('')
  const [detalle, setDetalle] = useState<Pedido | null>(null)
  const { data, isLoading, error } = usePedidos(0, 100, estado || undefined)
  const cambiar = useCambiarEstadoPedido()

  const columnas: ColumnDef<Pedido, unknown>[] = [
    { header: '#', accessorKey: 'id' },
    { header: 'Fecha', cell: ({ row }) => formatFecha(row.original.created_at) },
    { header: 'Cliente', cell: ({ row }) => `Usuario ${row.original.usuario_id}` },
    { header: 'Total', cell: ({ row }) => formatMoney(row.original.total) },
    { header: 'Estado', cell: ({ row }) => <BadgeEstado estado={row.original.estado} /> },
    {
      header: 'Acciones',
      cell: ({ row }) => (
        <div className="flex flex-wrap gap-2">
          <Button variante="fantasma" onClick={() => setDetalle(row.original)}>Ver</Button>
          {TRANSICIONES[row.original.estado].map((destino) => (
            <Button
              key={destino}
              variante={destino === 'CANCELADO' ? 'peligro' : 'primario'}
              disabled={cambiar.isPending}
              onClick={() => {
                if (destino !== 'CANCELADO' || window.confirm(`¿Cancelar el pedido #${row.original.id}? Se restituye el stock.`)) {
                  cambiar.mutate({ id: row.original.id, estado: destino })
                }
              }}
            >
              {destino === 'CANCELADO' ? 'Cancelar' : `Pasar a ${ETIQUETA_ESTADO[destino].toLowerCase()}`}
            </Button>
          ))}
        </div>
      ),
    },
  ]

  return (
    <>
      <PageTitle>Pedidos</PageTitle>
      <label className="mb-4 flex items-center gap-2 text-sm">
        Estado:
        <select
          value={estado}
          onChange={(e) => {
            setEstado(e.target.value as EstadoPedido | '')
          }}
          className="rounded-lg border border-stone-300 bg-white px-3 py-2"
        >
          <option value="">Todos</option>
          {ESTADOS.map((e) => (
            <option key={e} value={e}>{ETIQUETA_ESTADO[e]}</option>
          ))}
        </select>
      </label>
      {cambiar.error && <EstadoError mensaje={handleApiError(cambiar.error)} />}
      {isLoading ? <Spinner /> : error || !data ? <EstadoError mensaje={handleApiError(error)} /> : (
        <DataTable data={data.items} columns={columnas} vacio="No hay pedidos." pageSize={10} />
      )}
      {detalle && (
        <Modal titulo={`Pedido #${detalle.id}`} onClose={() => setDetalle(null)}>
          <PedidoDetalle pedido={detalle} />
        </Modal>
      )}
    </>
  )
}
