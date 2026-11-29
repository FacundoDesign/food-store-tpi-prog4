import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { Spinner } from '../shared/components'
import type { Rol } from '../features/auth/types'
import { useAuthStore } from '../store'

/** Sin sesión -> /login; sin el rol -> /unauthorized. Muestra un indicador mientras checkSession confirma. */
export function ProtectedRoute({ rol }: { rol?: Rol }) {
  const usuario = useAuthStore((s) => s.usuario)
  const cargando = useAuthStore((s) => s.cargando)
  const location = useLocation()

  if (cargando) return <Spinner texto="Verificando sesión…" />
  if (!usuario) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  if (rol && usuario.role !== rol) return <Navigate to="/unauthorized" replace />
  return <Outlet />
}
