import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { usuariosApi } from '../api/usuarios'

export const usuariosKeys = { lista: ['usuarios'] as const }

export function useUsuarios() {
  return useQuery({ queryKey: usuariosKeys.lista, queryFn: usuariosApi.listar })
}

export function useCambiarUsuario() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (v: { id: number; desactivar: boolean }) => usuariosApi.cambiarEstado(v.id, v.desactivar),
    onSuccess: () => qc.invalidateQueries({ queryKey: usuariosKeys.lista }),
  })
}
