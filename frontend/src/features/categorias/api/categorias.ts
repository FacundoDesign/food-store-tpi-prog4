import { api } from '../../../shared/api'
import type { Categoria, CategoriaForm } from '../types'

export const categoriasApi = {
  async listar(): Promise<Categoria[]> {
    return (await api.get<Categoria[]>('/categorias')).data
  },
  async guardar(id: number | undefined, datos: CategoriaForm): Promise<Categoria> {
    return id === undefined
      ? (await api.post<Categoria>('/categorias', datos)).data
      : (await api.put<Categoria>(`/categorias/${id}`, datos)).data
  },
  async eliminar(id: number): Promise<void> {
    await api.delete(`/categorias/${id}`)
  },
}
