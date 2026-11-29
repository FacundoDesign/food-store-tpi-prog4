import { api } from '../../../shared/api'
import type { Paginado } from '../../../shared/types'
import type { EstadoPedido, Pedido, PedidoCrear, ResumenPedidos } from '../types'

export const pedidosApi = {
  async listar(skip: number, limit: number, estado?: EstadoPedido): Promise<Paginado<Pedido>> {
    return (await api.get<Paginado<Pedido>>('/pedidos', { params: { skip, limit, estado } })).data
  },
  async obtener(id: number): Promise<Pedido> {
    return (await api.get<Pedido>(`/pedidos/${id}`)).data
  },
  async resumen(): Promise<ResumenPedidos> {
    return (await api.get<ResumenPedidos>('/pedidos/resumen')).data
  },
  async crear(datos: PedidoCrear): Promise<Pedido> {
    return (await api.post<Pedido>('/pedidos', datos)).data
  },
  async cancelar(id: number): Promise<Pedido> {
    return (await api.patch<Pedido>(`/pedidos/${id}/cancelar`)).data
  },
  async cambiarEstado(id: number, estado: EstadoPedido): Promise<Pedido> {
    return (await api.patch<Pedido>(`/pedidos/${id}/estado`, { estado })).data
  },
}
