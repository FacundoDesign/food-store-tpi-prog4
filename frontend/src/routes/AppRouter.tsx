import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { LoginPage, RegisterPage, UnauthorizedPage } from '../features/auth'
import { AdminCategoriasPage } from '../features/categorias'
import {
  AdminPedidosPage,
  AdminResumenPage,
  CarritoPage,
  CheckoutPage,
  MisPedidosPage,
  PedidoPage,
} from '../features/pedidos'
import { AdminProductosPage, CatalogoPage } from '../features/productos'
import { AdminUsuariosPage } from '../features/usuarios'
import { AdminLayout } from '../shared/layout/AdminLayout'
import { MainLayout } from '../shared/layout/MainLayout'
import { ProtectedRoute } from './ProtectedRoute'

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route index element={<CatalogoPage />} />
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />
          <Route path="carrito" element={<CarritoPage />} />
          <Route path="unauthorized" element={<UnauthorizedPage />} />
          <Route element={<ProtectedRoute />}>
            <Route path="checkout" element={<CheckoutPage />} />
            <Route path="mis-pedidos" element={<MisPedidosPage />} />
            <Route path="mis-pedidos/:id" element={<PedidoPage />} />
          </Route>
          <Route path="admin" element={<ProtectedRoute rol="admin" />}>
            <Route element={<AdminLayout />}>
              <Route index element={<Navigate to="resumen" replace />} />
              <Route path="resumen" element={<AdminResumenPage />} />
              <Route path="categorias" element={<AdminCategoriasPage />} />
              <Route path="productos" element={<AdminProductosPage />} />
              <Route path="pedidos" element={<AdminPedidosPage />} />
              <Route path="usuarios" element={<AdminUsuariosPage />} />
            </Route>
          </Route>
          <Route path="*" element={<p className="py-12 text-center text-stone-500">Página no encontrada.</p>} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
