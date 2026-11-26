// components/cart/CartButton.tsx
'use client'

import { ShoppingCart } from 'lucide-react'
import { useCart } from '@/components/cart/CartProvider'

const MAX_BADGE = 99

export default function CartButton() {
  const { totalItems, openCart, hydrated } = useCart()
  const showBadge = hydrated && totalItems > 0

  return (
    <button
      type="button"
      onClick={openCart}
      aria-label={showBadge ? `Abrir carrito (${totalItems} artículos)` : 'Abrir carrito'}
      className="relative inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-brand-ink ring-1 ring-brand-olive/15 transition hover:bg-brand-sand focus-ring"
    >
      <ShoppingCart className="h-5 w-5" aria-hidden="true" />
      {showBadge && (
        <span
          aria-hidden="true"
          className="absolute -right-1 -top-1 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-brand-olive px-1 text-[11px] font-bold leading-none text-brand-cream ring-2 ring-brand-cream"
        >
          {totalItems > MAX_BADGE ? `${MAX_BADGE}+` : totalItems}
        </span>
      )}
    </button>
  )
}
