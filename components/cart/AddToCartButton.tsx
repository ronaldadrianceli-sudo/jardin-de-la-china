// components/cart/AddToCartButton.tsx
'use client'

import { useEffect, useRef, useState } from 'react'
import { Check, PackageX, ShoppingCart } from 'lucide-react'
import { useCart } from '@/components/cart/CartProvider'
import type { Plant } from '@/lib/types'
import { plantStock } from '@/lib/utils'

export default function AddToCartButton({
  plant,
  className = '',
}: {
  plant: Plant
  className?: string
}) {
  const { addItem, items } = useCart()
  const [added, setAdded] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Limpia el temporizador si la tarjeta se desmonta (p. ej. al filtrar).
  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current)
    }
  }, [])

  const stock = plantStock(plant)
  const inCart = items.find((item) => item.id === plant.id)?.quantity ?? 0
  const remaining = Math.max(0, stock - inCart)
  const soldOut = !plant.available || stock <= 0

  function handleClick() {
    addItem(plant)
    setAdded(true)
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => setAdded(false), 1800)
  }

  if (soldOut) {
    return (
      <button type="button" disabled className={`btn-cart w-full ${className}`}>
        <PackageX className="h-4 w-4" aria-hidden="true" /> Agotado
      </button>
    )
  }

  if (remaining <= 0) {
    return (
      <button type="button" disabled className={`btn-cart w-full ${className}`}>
        <Check className="h-4 w-4" aria-hidden="true" /> Sin más stock
      </button>
    )
  }

  return (
    <>
      <button type="button" onClick={handleClick} className={`btn-cart w-full ${className}`}>
        {added ? (
          <>
            <Check className="h-4 w-4" aria-hidden="true" /> ¡Añadido!
          </>
        ) : (
          <>
            <ShoppingCart className="h-4 w-4" aria-hidden="true" /> Añadir al carrito
          </>
        )}
      </button>
      <span className="sr-only" aria-live="polite">
        {added ? `${plant.name} añadido al carrito` : ''}
      </span>
    </>
  )
}
