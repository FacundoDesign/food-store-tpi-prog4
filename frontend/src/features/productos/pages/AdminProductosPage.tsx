import { useState } from 'react'
import { useForm } from '@tanstack/react-form'
import type { ColumnDef } from '@tanstack/react-table'
import { useCategorias } from '../../categorias'
import { Button, DataTable, EstadoError, FormField, Modal, PageTitle, Spinner } from '../../../shared/components'
import { handleApiError } from '../../../shared/api'
import { formatMoney } from '../../../shared/lib'
import type { Producto } from '../types'
import { useActualizarStock, useEliminarProducto, useGuardarProducto, useProductosAdmin } from '../hooks/useProductos'

function ProductoModal({ producto, onClose }: { producto: Producto | null; onClose: () => void }) {
  const { data: categorias } = useCategorias()
  const guardar = useGuardarProducto()
  const form = useForm({
    defaultValues: {
      categoria_id: String(producto?.categoria_id ?? categorias?.[0]?.id ?? ''),
      nombre: producto?.nombre ?? '',
      descripcion: producto?.descripcion ?? '',
      precio_base: String(producto?.precio_base ?? ''),
      imagen_url: producto?.imagen_url ?? '',
      stock: String(producto?.stock ?? 0),
      disponible: producto?.disponible ?? true,
    },
    onSubmit: async ({ value }) => {
      await guardar.mutateAsync({
        id: producto?.id,
        datos: {
          categoria_id: Number(value.categoria_id),
          nombre: value.nombre.trim(),
          descripcion: value.descripcion.trim() || null,
          precio_base: Number(value.precio_base),
          imagen_url: value.imagen_url.trim() || null,
          stock: Number(value.stock),
          disponible: value.disponible,
        },
      })
      onClose()
    },
  })
  const numeroNoNegativo = (v: string) => (v === '' || Number.isNaN(Number(v)) || Number(v) < 0 ? 'Debe ser un número mayor o igual a 0' : undefined)
  return (
    <Modal titulo={producto ? 'Editar producto' : 'Nuevo producto'} onClose={onClose}>
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault()
          void form.handleSubmit()
        }}
      >
        <form.Field name="nombre" validators={{ onChange: ({ value }) => (value.trim() ? undefined : 'El nombre es obligatorio') }}>
          {(f) => <FormField field={f} label="Nombre" />}
        </form.Field>
        <form.Field name="categoria_id" validators={{ onChange: ({ value }) => (value ? undefined : 'Elegí una categoría') }}>
          {(f) => (
            <FormField
              field={f}
              label="Categoría"
              type="select"
              opciones={[{ valor: '', etiqueta: 'Seleccionar…' }, ...(categorias ?? []).map((c) => ({ valor: String(c.id), etiqueta: c.nombre }))]}
            />
          )}
        </form.Field>
        <form.Field name="descripcion">{(f) => <FormField field={f} label="Descripción" type="textarea" />}</form.Field>
        <div className="grid grid-cols-2 gap-4">
          <form.Field name="precio_base" validators={{ onChange: ({ value }) => numeroNoNegativo(value) }}>
            {(f) => <FormField field={f} label="Precio" type="number" step="0.01" />}
          </form.Field>
          <form.Field
            name="stock"
            validators={{ onChange: ({ value }) => numeroNoNegativo(value) ?? (Number.isInteger(Number(value)) ? undefined : 'Debe ser entero') }}
          >
            {(f) => <FormField field={f} label="Stock" type="number" />}
          </form.Field>
        </div>
        <form.Field name="imagen_url">{(f) => <FormField field={f} label="URL de imagen (opcional)" />}</form.Field>
        <form.Field name="disponible">{(f) => <FormField field={f} label="Disponible para la venta" type="checkbox" />}</form.Field>
        {guardar.error && <EstadoError mensaje={handleApiError(guardar.error)} />}
        <div className="flex justify-end gap-2">
          <Button variante="secundario" onClick={onClose}>Cancelar</Button>
          <Button type="submit" disabled={guardar.isPending}>Guardar</Button>
        </div>
      </form>
    </Modal>
  )
}

function StockModal({ producto, onClose }: { producto: Producto; onClose: () => void }) {
  const actualizar = useActualizarStock()
  const form = useForm({
    defaultValues: { stock: String(producto.stock), disponible: producto.disponible },
    onSubmit: async ({ value }) => {
      await actualizar.mutateAsync({ id: producto.id, stock: Number(value.stock), disponible: value.disponible })
      onClose()
    },
  })
  return (
    <Modal titulo={`Stock: ${producto.nombre}`} onClose={onClose}>
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault()
          void form.handleSubmit()
        }}
      >
        <form.Field
          name="stock"
          validators={{
            onChange: ({ value }) =>
              value === '' || !Number.isInteger(Number(value)) || Number(value) < 0 ? 'Debe ser un entero mayor o igual a 0' : undefined,
          }}
        >
          {(f) => <FormField field={f} label="Stock" type="number" />}
        </form.Field>
        <form.Field name="disponible">{(f) => <FormField field={f} label="Disponible" type="checkbox" />}</form.Field>
        {actualizar.error && <EstadoError mensaje={handleApiError(actualizar.error)} />}
        <div className="flex justify-end gap-2">
          <Button variante="secundario" onClick={onClose}>Cancelar</Button>
          <Button type="submit" disabled={actualizar.isPending}>Guardar</Button>
        </div>
      </form>
    </Modal>
  )
}

export function AdminProductosPage() {
  const [busqueda, setBusqueda] = useState('')
  const [editando, setEditando] = useState<Producto | null | undefined>(undefined)
  const [stockDe, setStockDe] = useState<Producto | null>(null)
  const { data, isLoading, error } = useProductosAdmin(busqueda)
  const eliminar = useEliminarProducto()

  const columnas: ColumnDef<Producto, unknown>[] = [
    { header: 'Nombre', accessorKey: 'nombre' },
    { header: 'Categoría', cell: ({ row }) => row.original.categoria.nombre },
    { header: 'Precio', cell: ({ row }) => formatMoney(row.original.precio_base) },
    { header: 'Stock', accessorKey: 'stock' },
    { header: 'Disponible', cell: ({ row }) => (row.original.disponible ? 'Sí' : 'No') },
    {
      header: 'Acciones',
      cell: ({ row }) => (
        <div className="flex flex-wrap gap-2">
          <Button variante="secundario" onClick={() => setStockDe(row.original)}>Stock</Button>
          <Button variante="secundario" onClick={() => setEditando(row.original)}>Editar</Button>
          <Button
            variante="peligro"
            disabled={eliminar.isPending}
            onClick={() => {
              if (window.confirm(`¿Dar de baja "${row.original.nombre}"?`)) eliminar.mutate(row.original.id)
            }}
          >
            Baja
          </Button>
        </div>
      ),
    },
  ]

  return (
    <>
      <PageTitle acciones={<Button onClick={() => setEditando(null)}>Nuevo producto</Button>}>Productos</PageTitle>
      <label className="mb-4 block">
        <span className="sr-only">Buscar producto</span>
        <input
          type="search"
          value={busqueda}
          onChange={(e) => {
            setBusqueda(e.target.value)
          }}
          placeholder="Buscar por nombre…"
          className="w-full max-w-sm rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm"
        />
      </label>
      {eliminar.error && <EstadoError mensaje={handleApiError(eliminar.error)} />}
      {isLoading ? <Spinner /> : error || !data ? <EstadoError mensaje={handleApiError(error)} /> : (
        <DataTable data={data.items} columns={columnas} vacio="No hay productos." pageSize={10} />
      )}
      {editando !== undefined && <ProductoModal producto={editando} onClose={() => setEditando(undefined)} />}
      {stockDe && <StockModal producto={stockDe} onClose={() => setStockDe(null)} />}
    </>
  )
}
