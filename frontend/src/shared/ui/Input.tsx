import type { InputHTMLAttributes } from 'react'

export const ESTILO_CAMPO =
  'w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-brand-600 focus:outline-none'

export function Input({ className = '', ...rest }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={`${ESTILO_CAMPO} ${className}`} {...rest} />
}
