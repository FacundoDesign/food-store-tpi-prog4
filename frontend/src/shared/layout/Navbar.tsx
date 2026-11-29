import { NavLink, useNavigate } from 'react-router-dom'
import { useLogout } from '../../features/auth'
import { selectCantidadTotal, useAuthStore, useCartStore } from '../../store'
import { Button } from '../components'

const enlace = ({ isActive }: { isActive: boolean }) =>
  `rounded-lg px-3 py-2 text-sm font-medium ${isActive ? 'bg-brand-100 text-brand-700' : 'text-stone-700 hover:bg-stone-200'}`

export function Navbar() {
  const user = useAuthStore((s) => s.usuario)
  const cantidad = useCartStore(selectCantidadTotal)
  const logout = useLogout()
  const navigate = useNavigate()

  return (
    <header className="border-b border-stone-200 bg-white">
        <nav aria-label="Principal" className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-4 py-3">
          <NavLink to="/" className="mr-4 text-lg font-bold text-brand-700">Food Store</NavLink>
          <NavLink to="/" end className={enlace}>Catálogo</NavLink>
          {user && <NavLink to="/mis-pedidos" className={enlace}>Mis pedidos</NavLink>}
          {user?.role === 'admin' && <NavLink to="/admin/resumen" className={enlace}>Administración</NavLink>}
          <div className="ml-auto flex items-center gap-2">
            <NavLink to="/carrito" className={enlace}>Carrito{cantidad > 0 ? ` (${cantidad})` : ''}</NavLink>
            {user ? (
              <>
                <span className="hidden text-sm text-stone-600 sm:inline">
                  {user.full_name} · {user.role === 'admin' ? 'Administrador' : 'Cliente'}
                </span>
                <Button
                  variante="secundario"
                  disabled={logout.isPending}
                  onClick={() => logout.mutate(undefined, { onSettled: () => navigate('/login') })}
                >
                  Cerrar sesión
                </Button>
              </>
            ) : (
              <NavLink to="/login" className={enlace}>Ingresar</NavLink>
            )}
          </div>
        </nav>
    </header>
  )
}
