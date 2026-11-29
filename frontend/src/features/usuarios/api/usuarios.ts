import { api } from '../../../shared/api'
import type { User } from '../../auth/types'

export const usuariosApi = {
  async listar(): Promise<User[]> {
    return (await api.get<User[]>('/admin/usuarios')).data
  },
  async cambiarEstado(id: number, desactivar: boolean): Promise<User> {
    return (await api.post<User>(`/admin/usuarios/${id}/${desactivar ? 'desactivar' : 'activar'}`)).data
  },
}
