import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { authApi } from '../features/auth/api/auth'
import { queryClient } from '../shared/api/queryClient'
import type { User } from '../features/auth/types'

interface AuthState {
  usuario: User | null
  cargando: boolean
  login: (username: string, password: string) => Promise<User>
  logout: () => Promise<void>
  checkSession: () => Promise<void>
  /** Limpia la sesión local sin llamar al servidor (la usa el interceptor de Axios). */
  limpiar: () => void
}

/**
 * Sesión del cliente. NO guarda el token (vive en una cookie HttpOnly que el JS no
 * puede leer): partialize guarda solo el usuario, para pintar la interfaz sin
 * parpadeo. Al montar la app se revalida contra GET /auth/me (checkSession).
 */
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      usuario: null,
      cargando: true,
      login: async (username, password) => {
        await authApi.login(username, password)
        const usuario = await authApi.me()
        queryClient.clear()
        set({ usuario, cargando: false })
        return usuario
      },
      logout: async () => {
        try {
          await authApi.logout()
        } finally {
          queryClient.clear()
          set({ usuario: null, cargando: false })
        }
      },
      checkSession: async () => {
        try {
          set({ usuario: await authApi.me(), cargando: false })
        } catch {
          set({ usuario: null, cargando: false })
        }
      },
      limpiar: () => set({ usuario: null, cargando: false }),
    }),
    { name: 'foodstore-auth', partialize: (s) => ({ usuario: s.usuario }) },
  ),
)
