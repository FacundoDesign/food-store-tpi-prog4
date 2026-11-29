import axios from 'axios'
import { useAuthStore } from '../../store/authStore'
import { queryClient } from './queryClient'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:8000/api/v1',
  withCredentials: true, // adjunta la cookie HttpOnly con el JWT
})

// Se limpia la sesión local ante: 401 fuera de /auth/token y /auth/me, o 400 con
// detail "Cuenta de usuario desactivada". ProtectedRoute redirige al login al quedar sin usuario.
api.interceptors.response.use(
  (r) => r,
  (error: unknown) => {
    if (axios.isAxiosError<{ detail?: unknown }>(error)) {
      const url = error.config?.url ?? ''
      const estado = error.response?.status
      const sinSesion = estado === 401 && !url.startsWith('/auth/token') && !url.startsWith('/auth/me')
      const desactivada =
        estado === 400 && error.response?.data?.detail === 'Cuenta de usuario desactivada'
      if (sinSesion || desactivada) {
        useAuthStore.getState().limpiar()
        queryClient.clear()
      }
    }
    return Promise.reject(error)
  },
)
