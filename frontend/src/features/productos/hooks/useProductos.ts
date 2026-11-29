import { keepPreviousData, useMutation, useQueries, useQuery, useQueryClient } from '@tanstack/react-query'
import { productosApi } from '../api/productos'
import type { FiltrosProductos, ProductoForm } from '../types'

export const productosKeys = {
  lista: (f: FiltrosProductos) => ['productos', f] as const,
  admin: (search: string) => ['productos', 'admin', search] as const,
  detalle: (id: number) => ['producto', id] as const,
}

export function useProductos(filtros: FiltrosProductos) {
  return useQuery({
    queryKey: productosKeys.lista(filtros),
    queryFn: () => productosApi.listar(filtros),
    placeholderData: keepPreviousData,
  })
}

export function useProducto(id: number) {
  return useQuery({ queryKey: productosKeys.detalle(id), queryFn: () => productosApi.obtener(id) })
}

/** El panel pide limit=100 y pagina en el cliente con TanStack Table. */
export function useProductosAdmin(search: string) {
  return useQuery({
    queryKey: productosKeys.admin(search),
    queryFn: () => productosApi.listar({ skip: 0, limit: 100, search: search || undefined }),
    placeholderData: keepPreviousData,
  })
}

/** Producto vigente (precio y stock reales) de cada ítem del carrito. null = ya no se vende. */
export function useProductosVigentes(ids: number[]) {
  return useQueries({
    queries: ids.map((id) => ({
      queryKey: productosKeys.detalle(id),
      queryFn: () => productosApi.obtenerOVacio(id),
    })),
  })
}

function useInvalidarProductos() {
  const qc = useQueryClient()
  return () =>
    Promise.all([
      qc.invalidateQueries({ queryKey: ['productos'] }),
      qc.invalidateQueries({ queryKey: ['producto'] }),
    ])
}

export function useGuardarProducto() {
  const invalidar = useInvalidarProductos()
  return useMutation({
    mutationFn: (v: { id?: number; datos: ProductoForm }) => productosApi.guardar(v.id, v.datos),
    onSuccess: invalidar,
  })
}

export function useActualizarStock() {
  const invalidar = useInvalidarProductos()
  return useMutation({
    mutationFn: (v: { id: number; stock: number; disponible: boolean }) =>
      productosApi.actualizarStock(v.id, v.stock, v.disponible),
    onSuccess: invalidar,
  })
}

export function useEliminarProducto() {
  const invalidar = useInvalidarProductos()
  return useMutation({ mutationFn: (id: number) => productosApi.eliminar(id), onSuccess: invalidar })
}
