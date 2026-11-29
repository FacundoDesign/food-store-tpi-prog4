import { useForm } from '@tanstack/react-form'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Button, EstadoError, FormField, PageTitle } from '../../../shared/components'
import { handleApiError } from '../../../shared/api'
import { formatMoney } from '../../../shared/lib'
import type { FormaPago } from '../types'
import { useCartStore } from '../../../store'
import { useCrearPedido } from '../hooks/usePedidos'

const PAGOS: { valor: FormaPago; etiqueta: string }[] = [
  { valor: 'EFECTIVO', etiqueta: 'Efectivo al recibir' },
  { valor: 'TRANSFERENCIA', etiqueta: 'Transferencia bancaria' },
]

export function CheckoutPage() {
  const items = useCartStore((s) => s.items)
  const crear = useCrearPedido()
  const navigate = useNavigate()

  const form = useForm({
    defaultValues: { direccion_entrega: '', forma_pago: 'EFECTIVO' as string, notas: '' },
    onSubmit: async ({ value }) => {
      try {
        await crear.mutateAsync({
          items: items.map((i) => ({ producto_id: i.producto_id, cantidad: i.cantidad })),
          forma_pago: value.forma_pago as FormaPago,
          direccion_entrega: value.direccion_entrega.trim(),
          notas: value.notas.trim() || null,
        })
        useCartStore.getState().vaciar()
        navigate('/mis-pedidos', { replace: true })
      } catch {
        /* el detail del backend se muestra desde crear.error */
      }
    },
  })

  if (items.length === 0 && !crear.isSuccess) return <Navigate to="/carrito" replace />

  const estimado = items.reduce((a, i) => a + i.precio_unitario * i.cantidad, 0)

  return (
    <section className="mx-auto max-w-xl">
      <PageTitle>Confirmar pedido</PageTitle>
      <p className="mb-4 text-sm text-stone-600">
        {items.length} producto(s) · total estimado {formatMoney(estimado)} ·{' '}
        <Link to="/carrito" className="text-brand-700 hover:underline">
          editar carrito
        </Link>
      </p>
      <form
        className="space-y-4 rounded-xl border border-stone-200 bg-white p-5"
        onSubmit={(e) => {
          e.preventDefault()
          void form.handleSubmit()
        }}
      >
        <form.Field
          name="direccion_entrega"
          validators={{
            onBlur: ({ value }) => {
              const n = value.trim().length
              return n < 5 ? 'La dirección debe tener al menos 5 caracteres' : n > 200 ? 'Máximo 200 caracteres' : undefined
            },
          }}
        >
          {(f) => <FormField field={f} label="Dirección de entrega" autoComplete="street-address" />}
        </form.Field>
        <form.Field name="forma_pago">
          {(f) => <FormField field={f} label="Forma de pago" type="select" opciones={PAGOS.map((p) => ({ valor: p.valor, etiqueta: p.etiqueta }))} />}
        </form.Field>
        <form.Field name="notas">
          {(f) => <FormField field={f} label="Notas (opcional)" type="textarea" placeholder="Timbre, piso, aclaraciones…" />}
        </form.Field>
        {crear.isError && <EstadoError mensaje={handleApiError(crear.error)} />}
        <form.Subscribe selector={(s) => s.canSubmit && !s.isSubmitting}>
          {(ok) => (
            <Button type="submit" className="w-full" disabled={!ok}>
              {crear.isPending ? 'Confirmando…' : 'Confirmar pedido'}
            </Button>
          )}
        </form.Subscribe>
      </form>
    </section>
  )
}
