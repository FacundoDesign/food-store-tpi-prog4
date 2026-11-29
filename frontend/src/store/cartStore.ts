import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/** Solo datos de visualización: el precio real lo calcula el servidor al confirmar. */
export interface ItemCarrito {
  producto_id: number
  nombre: string
  precio_unitario: number
  imagen_url: string | null
  cantidad: number
}

interface CartState {
  items: ItemCarrito[]
  agregar: (item: Omit<ItemCarrito, 'cantidad'>, stock: number) => void
  cambiarCantidad: (producto_id: number, cantidad: number) => void
  quitar: (producto_id: number) => void
  vaciar: () => void
  total: () => number
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      agregar: (item, stock) =>
        set((s) => {
          const existente = s.items.find((i) => i.producto_id === item.producto_id)
          if (existente) {
            return {
              items: s.items.map((i) =>
                i.producto_id === item.producto_id
                  ? { ...i, ...item, cantidad: Math.min(i.cantidad + 1, Math.max(stock, 1)) }
                  : i,
              ),
            }
          }
          return { items: [...s.items, { ...item, cantidad: 1 }] }
        }),
      cambiarCantidad: (producto_id, cantidad) =>
        set((s) => ({
          items: s.items.map((i) => (i.producto_id === producto_id ? { ...i, cantidad } : i)),
        })),
      quitar: (producto_id) => set((s) => ({ items: s.items.filter((i) => i.producto_id !== producto_id) })),
      vaciar: () => set({ items: [] }),
      total: () => get().items.reduce((acc, i) => acc + i.precio_unitario * i.cantidad, 0),
    }),
    { name: 'foodstore-cart', partialize: (s) => ({ items: s.items }) },
  ),
)

export const selectCantidadTotal = (s: CartState): number =>
  s.items.reduce((acc, i) => acc + i.cantidad, 0)
