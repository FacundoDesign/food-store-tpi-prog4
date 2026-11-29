const moneda = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' })
const fecha = new Intl.DateTimeFormat('es-AR', { dateStyle: 'short', timeStyle: 'short' })

export const formatMoney = (valor: number): string => moneda.format(valor)

/** El backend envía fechas UTC sin zona: se interpretan como UTC. */
export const formatFecha = (iso: string): string =>
  fecha.format(new Date(iso.endsWith('Z') ? iso : `${iso}Z`))
