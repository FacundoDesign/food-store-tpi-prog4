import { NavLink, Outlet } from 'react-router-dom'

const enlace = ({ isActive }: { isActive: boolean }) =>
  `rounded-lg px-3 py-2 text-sm font-medium ${isActive ? 'bg-brand-100 text-brand-700' : 'text-stone-700 hover:bg-stone-200'}`

export function AdminLayout() {
  return (
    <div className="grid gap-6 md:grid-cols-[12rem_1fr]">
      <nav aria-label="Administración" className="flex gap-1 md:flex-col">
        <NavLink to="/admin/resumen" className={enlace}>Resumen</NavLink>
        <NavLink to="/admin/categorias" className={enlace}>Categorías</NavLink>
        <NavLink to="/admin/productos" className={enlace}>Productos</NavLink>
        <NavLink to="/admin/pedidos" className={enlace}>Pedidos</NavLink>
        <NavLink to="/admin/usuarios" className={enlace}>Usuarios</NavLink>
      </nav>
      <section><Outlet /></section>
    </div>
  )
}
