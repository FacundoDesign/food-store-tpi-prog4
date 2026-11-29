import type { AnyFieldApi } from '@tanstack/react-form'
import { ESTILO_CAMPO, Input } from '../ui'

interface Props {
  field: AnyFieldApi
  label: string
  type?: 'text' | 'password' | 'email' | 'number' | 'textarea' | 'select' | 'checkbox'
  opciones?: { valor: string; etiqueta: string }[]
  placeholder?: string
  step?: string
  autoComplete?: string
}

const BASE = ESTILO_CAMPO

/** Campo de TanStack Form con label asociado y mensajes de error accesibles. */
export function FormField({ field, label, type = 'text', opciones, placeholder, step, autoComplete }: Props) {
  const errores = field.state.meta.isTouched ? field.state.meta.errors.map((e) => String(e)) : []
  const idError = `${field.name}-error`
  const comunes = {
    id: field.name,
    name: field.name,
    onBlur: field.handleBlur,
    'aria-invalid': errores.length > 0,
    'aria-describedby': errores.length > 0 ? idError : undefined,
  }

  if (type === 'checkbox') {
    return (
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          {...comunes}
          checked={Boolean(field.state.value)}
          onChange={(e) => field.handleChange(e.target.checked)}
          className="h-4 w-4 accent-brand-600"
        />
        {label}
      </label>
    )
  }

  return (
    <div>
      <label htmlFor={field.name} className="mb-1 block text-sm font-medium text-stone-700">
        {label}
      </label>
      {type === 'textarea' ? (
        <textarea
          {...comunes}
          rows={3}
          placeholder={placeholder}
          value={String(field.state.value ?? '')}
          onChange={(e) => field.handleChange(e.target.value)}
          className={BASE}
        />
      ) : type === 'select' ? (
        <select
          {...comunes}
          value={String(field.state.value ?? '')}
          onChange={(e) => field.handleChange(e.target.value)}
          className={BASE}
        >
          {opciones?.map((o) => (
            <option key={o.valor} value={o.valor}>
              {o.etiqueta}
            </option>
          ))}
        </select>
      ) : (
        <Input
          {...comunes}
          type={type}
          step={step}
          autoComplete={autoComplete}
          placeholder={placeholder}
          value={String(field.state.value ?? '')}
          onChange={(e) => field.handleChange(e.target.value)}
        />
      )}
      {errores.length > 0 && (
        <p id={idError} role="alert" className="mt-1 text-xs text-red-700">
          {errores.join('. ')}
        </p>
      )}
    </div>
  )
}
