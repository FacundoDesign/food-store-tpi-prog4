import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { pedidosApi } from '../api/pedidos'
import type { EstadoPedido, PedidoCrear } from '../types'

export const pedidosKeys = {
  lista: (skip: number, limit: number, estado?: EstadoPedido) => ['pedidos', 'lista', skip, limit, estado] as const,
  detalle: (id: number) => ['pedidos', 'detalle', id] as const,
  resumen: ['pedidos', 'resumen'] as const,
}

/** El backend devuelve solo los propios para `user` y todos para `admin`. */
export function usePedidos(skip: number, limit: number, estado?: EstadoPedido) {
  return useQuery({
    queryKey: pedidosKeys.lista(skip, limit, estado),
    queryFn: () => pedidosApi.listar(skip, limit, estado),
    placeholderData: keepPreviousData,
  })
}

export function usePedido(id: number) {
  return useQuery({ queryKey: pedidosKeys.detalle(id), queryFn: () => pedidosApi.obtener(id) })
}

export function useResumenPedidos() {
  return useQuery({ queryKey: pedidosKeys.resumen, queryFn: pedidosApi.resumen })
}

/** Los pedidos mueven stock: se invalidan pedidos y productos. */
function useInvalidar() {
  const qc = useQueryClient()
  return () =>
    Promise.all([
      qc.invalidateQueries({ queryKey: ['pedidos'] }),
      qc.invalidateQueries({ queryKey: ['productos'] }),
      qc.invalidateQueries({ queryKey: ['producto'] }),
    ])
}

export function useCrearPedido() {
  const invalidar = useInvalidar()
  return useMutation({ mutationFn: (datos: PedidoCrear) => pedidosApi.crear(datos), onSuccess: invalidar })
}

export function useCancelarPedido() {
  const invalidar = useInvalidar()
  return useMutation({ mutationFn: (id: number) => pedidosApi.cancelar(id), onSuccess: invalidar })
}

export function useCambiarEstadoPedido() {
  const invalidar = useInvalidar()
  return useMutation({
    mutationFn: (v: { id: number; estado: EstadoPedido }) => pedidosApi.cambiarEstado(v.id, v.estado),
    onSuccess: invalidar,
  })
}
