import { useState } from 'react'
import { useForm } from '@tanstack/react-form'
import type { ColumnDef } from '@tanstack/react-table'
import { Button, DataTable, EstadoError, FormField, Modal, PageTitle, Spinner } from '../../../shared/components'
import { handleApiError } from '../../../shared/api'
import type { Categoria } from '../types'
import { useCategorias, useEliminarCategoria, useGuardarCategoria } from '../hooks/useCategorias'

function CategoriaModal({ categoria, onClose }: { categoria: Categoria | null; onClose: () => void }) {
  const guardar = useGuardarCategoria()
  const form = useForm({
    defaultValues: { nombre: categoria?.nombre ?? '', descripcion: categoria?.descripcion ?? '' },
    onSubmit: async ({ value }) => {
      await guardar.mutateAsync({
        id: categoria?.id,
        datos: { nombre: value.nombre.trim(), descripcion: value.descripcion.trim() || null },
      })
      onClose()
    },
  })
  return (
    <Modal titulo={categoria ? 'Editar categoría' : 'Nueva categoría'} onClose={onClose}>
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault()
          void form.handleSubmit()
        }}
      >
        <form.Field
          name="nombre"
          validators={{
            onChange: ({ value }) => (value.trim().length < 2 || value.length > 100 ? 'Entre 2 y 100 caracteres' : undefined),
          }}
        >
          {(f) => <FormField field={f} label="Nombre" />}
        </form.Field>
        <form.Field name="descripcion">{(f) => <FormField field={f} label="Descripción" type="textarea" />}</form.Field>
        {guardar.error && <EstadoError mensaje={handleApiError(guardar.error)} />}
        <div className="flex justify-end gap-2">
          <Button variante="secundario" onClick={onClose}>Cancelar</Button>
          <Button type="submit" disabled={guardar.isPending}>Guardar</Button>
        </div>
      </form>
    </Modal>
  )
}

export function AdminCategoriasPage() {
  const { data, isLoading, error } = useCategorias()
  const eliminar = useEliminarCategoria()
  const [editando, setEditando] = useState<Categoria | null | undefined>(undefined)

  const columnas: ColumnDef<Categoria, unknown>[] = [
    { header: 'Nombre', accessorKey: 'nombre' },
    { header: 'Descripción', cell: ({ row }) => row.original.descripcion ?? '—' },
    {
      header: 'Acciones',
      cell: ({ row }) => (
        <div className="flex gap-2">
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
      <PageTitle acciones={<Button onClick={() => setEditando(null)}>Nueva categoría</Button>}>Categorías</PageTitle>
      {eliminar.error && <EstadoError mensaje={handleApiError(eliminar.error)} />}
      {isLoading ? <Spinner /> : error ? <EstadoError mensaje={handleApiError(error)} /> : (
        <DataTable data={data ?? []} columns={columnas} vacio="No hay categorías activas." pageSize={10} />
      )}
      {editando !== undefined && <CategoriaModal categoria={editando} onClose={() => setEditando(undefined)} />}
    </>
  )
}
