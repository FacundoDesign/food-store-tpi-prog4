import axios from 'axios'
import { api } from '../../../shared/api'
import type { Paginado } from '../../../shared/types'
import type { FiltrosProductos, Producto, ProductoForm } from '../types'

export const productosApi = {
  async listar(filtros: FiltrosProductos): Promise<Paginado<Producto>> {
    return (await api.get<Paginado<Producto>>('/productos', { params: filtros })).data
  },
  async obtener(id: number): Promise<Producto> {
    return (await api.get<Producto>(`/productos/${id}`)).data
  },
  /** Devuelve null si el producto ya no existe o está dado de baja (404). */
  async obtenerOVacio(id: number): Promise<Producto | null> {
    try {
      return await productosApi.obtener(id)
    } catch (e) {
      if (axios.isAxiosError(e) && e.response?.status === 404) return null
      throw e
    }
  },
  async guardar(id: number | undefined, datos: ProductoForm): Promise<Producto> {
    return id === undefined
      ? (await api.post<Producto>('/productos', datos)).data
      : (await api.put<Producto>(`/productos/${id}`, datos)).data
  },
  async actualizarStock(id: number, stock: number, disponible: boolean): Promise<Producto> {
    return (await api.patch<Producto>(`/productos/${id}/stock`, { stock, disponible })).data
  },
  async eliminar(id: number): Promise<void> {
    await api.delete(`/productos/${id}`)
  },
}
