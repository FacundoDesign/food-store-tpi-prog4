import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { categoriasApi } from '../api/categorias'
import type { CategoriaForm } from '../types'

export const categoriasKeys = { lista: ['categorias'] as const }

export function useCategorias() {
  return useQuery({ queryKey: categoriasKeys.lista, queryFn: categoriasApi.listar })
}

export function useGuardarCategoria() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (v: { id?: number; datos: CategoriaForm }) => categoriasApi.guardar(v.id, v.datos),
    onSuccess: () => qc.invalidateQueries({ queryKey: categoriasKeys.lista }),
  })
}

export function useEliminarCategoria() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => categoriasApi.eliminar(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: categoriasKeys.lista }),
  })
}
