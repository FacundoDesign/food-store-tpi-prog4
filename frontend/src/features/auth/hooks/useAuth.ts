import { useMutation } from '@tanstack/react-query'
import { useAuthStore } from '../../../store'
import { authApi } from '../api/auth'
import type { RegistroDatos } from '../types'

export function useLogin() {
  const login = useAuthStore((s) => s.login)
  return useMutation({ mutationFn: (v: { username: string; password: string }) => login(v.username, v.password) })
}

export function useRegister() {
  return useMutation({ mutationFn: (datos: RegistroDatos) => authApi.register(datos) })
}

export function useLogout() {
  const logout = useAuthStore((s) => s.logout)
  return useMutation({ mutationFn: () => logout() })
}
