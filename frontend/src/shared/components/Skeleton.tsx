/** Marcador de carga: ocupa el lugar del contenido mientras llegan los datos. */
export function Skeleton({ className = 'h-80' }: { className?: string }) {
  return <div className={`animate-pulse rounded-xl bg-stone-200 ${className}`} aria-hidden="true" />
}
