import { useEffect } from 'react'
import { AppRouter } from './routes'
import { useAuthStore } from './store'

export function App() {
  // Única llamada a la API desde un efecto: revalida la sesión (cookie) al montar la app.
  useEffect(() => {
    void useAuthStore.getState().checkSession()
  }, [])
  return <AppRouter />
}
