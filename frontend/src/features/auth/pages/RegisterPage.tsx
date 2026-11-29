import { useForm } from '@tanstack/react-form'
import { Link, useNavigate } from 'react-router-dom'
import { Button, EstadoError, FormField } from '../../../shared/components'
import { handleApiError } from '../../../shared/api'
import { useRegister } from '../hooks/useAuth'

const requerido = (msg: string) => ({ value }: { value: string }) => (value.trim() ? undefined : msg)

export function RegisterPage() {
  const registro = useRegister()
  const navigate = useNavigate()

  const form = useForm({
    defaultValues: { username: '', full_name: '', email: '', password: '' },
    onSubmit: async ({ value }) => {
      try {
        await registro.mutateAsync(value)
        navigate('/login', { replace: true })
      } catch {
        /* se muestra desde registro.error */
      }
    },
  })

  return (
    <div className="mx-auto mt-10 max-w-sm rounded-xl border border-stone-200 bg-white p-6 shadow-sm">
      <h1 className="mb-5 text-2xl font-bold">Crear cuenta</h1>
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault()
          void form.handleSubmit()
        }}
      >
        <form.Field
          name="username"
          validators={{
            onBlur: ({ value }) => (value.trim().length >= 3 ? undefined : 'Mínimo 3 caracteres'),
          }}
        >
          {(f) => <FormField field={f} label="Usuario" autoComplete="username" />}
        </form.Field>
        <form.Field name="full_name" validators={{ onBlur: requerido('Ingresá tu nombre') }}>
          {(f) => <FormField field={f} label="Nombre completo" autoComplete="name" />}
        </form.Field>
        <form.Field
          name="email"
          validators={{
            onBlur: ({ value }) => (/^\S+@\S+\.\S+$/.test(value) ? undefined : 'Ingresá un email válido'),
          }}
        >
          {(f) => <FormField field={f} label="Email" type="email" autoComplete="email" />}
        </form.Field>
        <form.Field
          name="password"
          validators={{
            onBlur: ({ value }) => (value.length >= 8 ? undefined : 'Mínimo 8 caracteres'),
          }}
        >
          {(f) => <FormField field={f} label="Contraseña" type="password" autoComplete="new-password" />}
        </form.Field>
        {registro.isError && <EstadoError mensaje={handleApiError(registro.error)} />}
        <form.Subscribe selector={(s) => s.canSubmit && !s.isSubmitting}>
          {(ok) => (
            <Button type="submit" className="w-full" disabled={!ok}>
              {registro.isPending ? 'Creando…' : 'Registrarme'}
            </Button>
          )}
        </form.Subscribe>
      </form>
      <p className="mt-4 text-center text-sm text-stone-600">
        ¿Ya tenés cuenta?{' '}
        <Link to="/login" className="font-medium text-brand-700 hover:underline">
          Ingresá
        </Link>
      </p>
    </div>
  )
}
