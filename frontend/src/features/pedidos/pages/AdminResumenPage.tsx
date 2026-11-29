import { useResumenPedidos } from '../hooks/usePedidos'
import { Card, EstadoError, PageTitle, Spinner } from '../../../shared/components'
import { handleApiError } from '../../../shared/api'
import { formatMoney } from '../../../shared/lib'

export function AdminResumenPage() {
  const { data, isLoading, error } = useResumenPedidos()
  if (isLoading) return <Spinner />
  if (error || !data) return <EstadoError mensaje={handleApiError(error)} />
  const tarjetas: { titulo: string; valor: string }[] = [
    { titulo: 'Pendientes', valor: String(data.pendientes) },
    { titulo: 'En preparación', valor: String(data.en_preparacion) },
    { titulo: 'Entregados', valor: String(data.entregados) },
    { titulo: 'Cancelados', valor: String(data.cancelados) },
    { titulo: 'Pedidos de hoy', valor: String(data.pedidos_hoy) },
    { titulo: 'Ingresos (entregados)', valor: formatMoney(data.ingresos_entregados) },
  ]
  return (
    <>
      <PageTitle>Resumen</PageTitle>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tarjetas.map((t) => (
          <Card key={t.titulo}>
            <p className="text-sm text-stone-500">{t.titulo}</p>
            <p className="mt-1 text-3xl font-bold">{t.valor}</p>
          </Card>
        ))}
      </div>
    </>
  )
}
