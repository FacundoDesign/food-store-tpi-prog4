import { api } from '../../../shared/api'
import type { RegistroDatos, User } from '../types'

export const authApi = {
  async login(username: string, password: string): Promise<void> {
    const form = new URLSearchParams({ username, password }) // formulario OAuth2
    await api.post('/auth/token', form, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    })
  },
  async me(): Promise<User> {
    return (await api.get<User>('/auth/me')).data
  },
  async register(datos: RegistroDatos): Promise<User> {
    return (await api.post<User>('/auth/register', datos)).data
  },
  async logout(): Promise<void> {
    await api.post('/auth/logout')
  },
}
