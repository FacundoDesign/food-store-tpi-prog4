import type { ColumnDef } from '@tanstack/react-table'
import { Button, DataTable, EstadoError, PageTitle, Spinner } from '../../../shared/components'
import { handleApiError } from '../../../shared/api'
import { formatFecha } from '../../../shared/lib'
import type { User } from '../../auth/types'
import { useAuthStore } from '../../../store'
import { useCambiarUsuario, useUsuarios } from '../hooks/useUsuarios'

export function AdminUsuariosPage() {
  const { data, isLoading, error } = useUsuarios()
  const cambiar = useCambiarUsuario()
  const yo = useAuthStore((s) => s.usuario)

  const columnas: ColumnDef<User, unknown>[] = [
    { header: 'Usuario', accessorKey: 'username' },
    { header: 'Nombre', accessorKey: 'full_name' },
    { header: 'Email', accessorKey: 'email' },
    { header: 'Rol', accessorKey: 'role' },
    { header: 'Alta', cell: ({ row }) => formatFecha(row.original.created_at) },
    { header: 'Estado', cell: ({ row }) => (row.original.disabled ? 'Desactivado' : 'Activo') },
    {
      header: 'Acciones',
      cell: ({ row }) =>
        row.original.disabled ? (
          <Button variante="secundario" disabled={cambiar.isPending} onClick={() => cambiar.mutate({ id: row.original.id, desactivar: false })}>
            Activar
          </Button>
        ) : row.original.id === yo?.id ? null : (
          <Button
            variante="peligro"
            disabled={cambiar.isPending}
            onClick={() => cambiar.mutate({ id: row.original.id, desactivar: true })}
          >
            Desactivar
          </Button>
        ),
    },
  ]

  return (
    <>
      <PageTitle>Usuarios</PageTitle>
      {cambiar.error && <EstadoError mensaje={handleApiError(cambiar.error)} />}
      {isLoading ? <Spinner /> : error ? <EstadoError mensaje={handleApiError(error)} /> : (
        <DataTable data={data ?? []} columns={columnas} vacio="No hay usuarios." pageSize={10} />
      )}
    </>
  )
}
