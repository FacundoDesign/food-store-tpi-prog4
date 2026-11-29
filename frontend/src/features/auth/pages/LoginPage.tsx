import { useForm } from '@tanstack/react-form'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Button, EstadoError, FormField } from '../../../shared/components'
import { handleApiError } from '../../../shared/api'
import { useAuthStore } from '../../../store'
import { useLogin } from '../hooks/useAuth'

interface LocationState {
  from?: string
}

export function LoginPage() {
  const user = useAuthStore((s) => s.usuario)
  const login = useLogin()
  const navigate = useNavigate()
  const from = (useLocation().state as LocationState | null)?.from

  const form = useForm({
    defaultValues: { username: '', password: '' },
    onSubmit: async ({ value }) => {
      try {
        const u = await login.mutateAsync(value)
        navigate(from ?? (u.role === 'admin' ? '/admin/resumen' : '/'), { replace: true })
      } catch {
        /* el error se muestra desde login.error */
      }
    },
  })

  if (user) return <Navigate to={user.role === 'admin' ? '/admin/resumen' : '/'} replace />

  return (
    <div className="mx-auto mt-10 max-w-sm rounded-xl border border-stone-200 bg-white p-6 shadow-sm">
      <h1 className="mb-1 text-2xl font-bold">Ingresar</h1>
      <p className="mb-5 text-sm text-stone-500">Entrá para hacer tu pedido.</p>
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault()
          void form.handleSubmit()
        }}
      >
        <form.Field
          name="username"
          validators={{ onBlur: ({ value }) => (value.trim() ? undefined : 'Ingresá tu usuario') }}
        >
          {(field) => <FormField field={field} label="Usuario" autoComplete="username" />}
        </form.Field>
        <form.Field
          name="password"
          validators={{ onBlur: ({ value }) => (value ? undefined : 'Ingresá tu contraseña') }}
        >
          {(field) => <FormField field={field} label="Contraseña" type="password" autoComplete="current-password" />}
        </form.Field>
        {login.isError && <EstadoError mensaje={handleApiError(login.error)} />}
        <form.Subscribe selector={(s) => s.canSubmit && !s.isSubmitting}>
          {(ok) => (
            <Button type="submit" className="w-full" disabled={!ok}>
              {login.isPending ? 'Ingresando…' : 'Ingresar'}
            </Button>
          )}
        </form.Subscribe>
      </form>
      <p className="mt-4 text-center text-sm text-stone-600">
        ¿No tenés cuenta?{' '}
        <Link to="/register" className="font-medium text-brand-700 hover:underline">
          Registrate
        </Link>
      </p>
    </div>
  )
}
