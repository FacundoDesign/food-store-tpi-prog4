import { Link } from 'react-router-dom'
import { EstadoVacio } from '../../../shared/components'

export function UnauthorizedPage() {
  return (
    <EstadoVacio titulo="No tenés permiso para ver esta página">
      <Link to="/" className="font-medium text-brand-700 hover:underline">
        Volver al inicio
      </Link>
    </EstadoVacio>
  )
}
