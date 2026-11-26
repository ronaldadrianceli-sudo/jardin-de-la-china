// components/cart/CartProvider.tsx
// Estado global del carrito con React Context + useReducer.
// Se persiste en localStorage (con validación al leer) y se sincroniza entre pestañas.
// Cada línea guarda el stock disponible al añadirla para no superar las unidades reales.
'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
  type ReactNode,
} from 'react'
import type { Plant } from '@/lib/types'
import { currentPrice, plantStock } from '@/lib/utils'

export const CART_STORAGE_KEY = 'jardin-de-la-china-cart-v1'
export const MAX_QUANTITY = 99

export interface CartItem {
  id: string
  name: string
  /** Precio vigente (oferta si aplica) al momento de añadir. */
  price: number
  image: string | null
  quantity: number
  /** Unidades disponibles cuando se añadió (limita las cantidades del carrito). */
  stock: number
}

type CartAction =
  | { type: 'add'; item: CartItem }
  | { type: 'remove'; id: string }
  | { type: 'setQuantity'; id: string; quantity: number }
  | { type: 'clear' }
  | { type: 'hydrate'; items: CartItem[] }

interface CartContextValue {
  items: CartItem[]
  totalItems: number
  totalPrice: number
  isOpen: boolean
  /** false hasta leer localStorage (evita parpadeos y desajustes de hidratación). */
  hydrated: boolean
  addItem: (plant: Plant, quantity?: number) => void
  removeItem: (id: string) => void
  setQuantity: (id: string, quantity: number) => void
  clearCart: () => void
  openCart: () => void
  closeCart: () => void
}

const CartContext = createContext<CartContextValue | null>(null)

/** Acota una cantidad entre 1 y el máximo permitido (stock y MAX_QUANTITY). */
function clampQuantity(value: number, max = MAX_QUANTITY): number {
  if (!Number.isFinite(value)) return 1
  const ceiling = Math.max(1, Math.min(MAX_QUANTITY, Math.floor(max)))
  return Math.min(ceiling, Math.max(1, Math.floor(value)))
}

/** Valida cada entrada leída de localStorage: descarta datos corruptos o manipulados. */
function parseStoredItem(value: unknown): CartItem | null {
  if (typeof value !== 'object' || value === null) return null
  const item = value as Record<string, unknown>

  if (typeof item.id !== 'string' || item.id.length === 0) return null
  if (typeof item.name !== 'string' || item.name.length === 0) return null
  if (typeof item.price !== 'number' || !Number.isFinite(item.price) || item.price < 0) return null

  // Los carritos antiguos no guardaban stock: se asume el máximo y se refresca al
  // volver a añadir la planta. Las líneas con stock 0 se descartan.
  const stock =
    typeof item.stock === 'number' && Number.isFinite(item.stock)
      ? Math.max(0, Math.floor(item.stock))
      : MAX_QUANTITY
  if (stock <= 0) return null

  return {
    id: item.id,
    name: item.name,
    price: item.price,
    image: typeof item.image === 'string' && item.image.length > 0 ? item.image : null,
    quantity: typeof item.quantity === 'number' ? clampQuantity(item.quantity, stock) : 1,
    stock,
  }
}

function parseStoredCart(raw: string | null): CartItem[] {
  if (!raw) return []
  try {
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []

    // Un id repetido no debe duplicar líneas: se conserva la primera aparición.
    const seen = new Set<string>()
    const items: CartItem[] = []
    for (const entry of parsed) {
      const item = parseStoredItem(entry)
      if (!item || seen.has(item.id)) continue
      seen.add(item.id)
      items.push(item)
    }
    return items
  } catch {
    return []
  }
}

function cartReducer(state: CartItem[], action: CartAction): CartItem[] {
  switch (action.type) {
    case 'add': {
      if (action.item.stock <= 0) return state
      const existing = state.find((item) => item.id === action.item.id)

      if (!existing) {
        return [
          ...state,
          { ...action.item, quantity: clampQuantity(action.item.quantity, action.item.stock) },
        ]
      }

      // Si se vuelve a añadir, se refrescan nombre/precio/imagen/stock actuales.
      return state.map((item) =>
        item.id === action.item.id
          ? {
              ...item,
              name: action.item.name,
              price: action.item.price,
              image: action.item.image,
              stock: action.item.stock,
              quantity: clampQuantity(item.quantity + action.item.quantity, action.item.stock),
            }
          : item
      )
    }
    case 'remove':
      return state.filter((item) => item.id !== action.id)
    case 'setQuantity': {
      if (action.quantity <= 0) return state.filter((item) => item.id !== action.id)
      return state.map((item) =>
        item.id === action.id
          ? { ...item, quantity: clampQuantity(action.quantity, item.stock) }
          : item
      )
    }
    case 'clear':
      return []
    case 'hydrate':
      return action.items
    default:
      return state
  }
}

export default function CartProvider({ children }: { children: ReactNode }) {
  const [items, dispatch] = useReducer(cartReducer, [])
  const [isOpen, setIsOpen] = useState(false)
  const [hydrated, setHydrated] = useState(false)

  // Carga inicial desde localStorage (sólo en el navegador).
  useEffect(() => {
    try {
      dispatch({ type: 'hydrate', items: parseStoredCart(window.localStorage.getItem(CART_STORAGE_KEY)) })
    } catch {
      // localStorage puede fallar en modo privado: el carrito funciona igual en memoria.
    }
    setHydrated(true)
  }, [])

  // Guarda cada cambio una vez hidratado (nunca antes, para no borrar el carrito guardado).
  useEffect(() => {
    if (!hydrated) return
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items))
    } catch {
      // Sin persistencia: no es un error crítico.
    }
  }, [items, hydrated])

  // Sincroniza el carrito entre pestañas abiertas.
  useEffect(() => {
    function onStorage(event: StorageEvent) {
      if (event.key !== CART_STORAGE_KEY) return
      dispatch({ type: 'hydrate', items: parseStoredCart(event.newValue) })
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const addItem = useCallback((plant: Plant, quantity = 1) => {
    const stock = plantStock(plant)
    if (stock <= 0) return

    dispatch({
      type: 'add',
      item: {
        id: plant.id,
        name: plant.name,
        price: currentPrice(plant),
        image: plant.image_urls[0] ?? null,
        quantity: clampQuantity(quantity, stock),
        stock,
      },
    })
  }, [])

  const removeItem = useCallback((id: string) => dispatch({ type: 'remove', id }), [])

  const setQuantity = useCallback(
    (id: string, quantity: number) => dispatch({ type: 'setQuantity', id, quantity }),
    []
  )

  const clearCart = useCallback(() => dispatch({ type: 'clear' }), [])
  const openCart = useCallback(() => setIsOpen(true), [])
  const closeCart = useCallback(() => setIsOpen(false), [])

  const totalItems = useMemo(() => items.reduce((sum, item) => sum + item.quantity, 0), [items])
  const totalPrice = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items]
  )

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      totalItems,
      totalPrice,
      isOpen,
      hydrated,
      addItem,
      removeItem,
      setQuantity,
      clearCart,
      openCart,
      closeCart,
    }),
    [
      items,
      totalItems,
      totalPrice,
      isOpen,
      hydrated,
      addItem,
      removeItem,
      setQuantity,
      clearCart,
      openCart,
      closeCart,
    ]
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext)
  if (!context) throw new Error('useCart debe usarse dentro de <CartProvider>')
  return context
}
