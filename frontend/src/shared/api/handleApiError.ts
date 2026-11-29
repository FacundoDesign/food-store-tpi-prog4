import axios from 'axios'

interface DetalleValidacion {
  msg?: string
  loc?: (string | number)[]
}

/** Devuelve el `detail` del backend como texto legible (string o lista de 422). */
export function handleApiError(error: unknown): string {
  if (axios.isAxiosError<{ detail?: string | DetalleValidacion[] }>(error)) {
    if (!error.response) return 'No se pudo conectar con el servidor. Verificá que esté en ejecución.'
    const detail = error.response.data?.detail
    if (typeof detail === 'string') return detail
    if (Array.isArray(detail)) return detail.map((d) => d.msg ?? 'Dato inválido').join('. ')
    return `Error ${error.response.status}`
  }
  return error instanceof Error ? error.message : 'Ocurrió un error inesperado'
}
