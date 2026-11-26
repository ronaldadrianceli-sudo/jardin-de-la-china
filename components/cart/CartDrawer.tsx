// components/cart/CartDrawer.tsx
// Drawer lateral con el resumen del carrito. Se monta una sola vez en el layout raíz.
'use client'

import { useEffect, useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, ImageOff, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react'
import { MAX_QUANTITY, useCart } from '@/components/cart/CartProvider'
import { formatPrice } from '@/lib/utils'

export default function CartDrawer() {
  const {
    items,
    totalItems,
    totalPrice,
    isOpen,
    hydrated,
    closeCart,
    clearCart,
    removeItem,
    setQuantity,
  } = useCart()

  const panelRef = useRef<HTMLDivElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)

  // Bloquea el scroll, cierra con Escape, atrapa el foco y lo devuelve al cerrar.
  useEffect(() => {
    if (!isOpen) return

    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null
    const originalOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const focusTimer = window.setTimeout(() => closeButtonRef.current?.focus(), 0)

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault()
        closeCart()
        return
      }
      if (event.key !== 'Tab' || !panelRef.current) return

      const focusable = panelRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
      if (focusable.length === 0) return

      const first = focusable[0]
      const last = focusable[focusable.length - 1]

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)

    return () => {
      window.clearTimeout(focusTimer)
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = originalOverflow
      previouslyFocused?.focus()
    }
  }, [isOpen, closeCart])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50">
      <div
        className="absolute inset-0 animate-fade-in bg-brand-ink/55 backdrop-blur-[2px]"
        onClick={closeCart}
        aria-hidden="true"
      />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-drawer-title"
        className="absolute inset-y-0 right-0 flex w-full max-w-md animate-slide-in-right flex-col bg-brand-cream shadow-2xl"
      >
        <header className="flex items-center justify-between gap-3 border-b border-brand-olive/10 px-5 py-4">
          <h2 id="cart-drawer-title" className="font-display text-2xl font-semibold text-brand-ink">
            Tu carrito
            {hydrated && totalItems > 0 && (
              <span className="ml-1 text-base font-normal text-brand-dark/60">
                ({totalItems} {totalItems === 1 ? 'artículo' : 'artículos'})
              </span>
            )}
          </h2>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={closeCart}
            aria-label="Cerrar carrito"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-brand-dark transition hover:bg-brand-sand focus-ring"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </header>

        {!hydrated ? (
          <div className="flex flex-1 items-center justify-center" role="status" aria-live="polite">
            <span
              className="h-8 w-8 animate-spin rounded-full border-2 border-brand-wood border-t-brand-primary"
              aria-hidden="true"
            />
            <span className="sr-only">Cargando carrito</span>
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
            <ShoppingBag className="h-12 w-12 text-brand-brown/40" aria-hidden="true" />
            <p className="font-display text-2xl text-brand-ink">Tu carrito está vacío</p>
            <p className="text-sm text-brand-dark/65">
              Explora el catálogo y añade tus plantas favoritas.
            </p>
            <Link href="/#catalogo" onClick={closeCart} className="btn-primary mt-2">
              Ver catálogo
            </Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-brand-olive/10 overflow-y-auto px-5">
              {items.map((item) => {
                const max = Math.min(MAX_QUANTITY, item.stock)
                return (
                  <li key={item.id} className="flex gap-3 py-4">
                    <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-2xl bg-white ring-1 ring-brand-olive/10">
                      {item.image ? (
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          sizes="64px"
                          className="object-cover"
                        />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center text-brand-brown/40">
                          <ImageOff className="h-5 w-5" aria-hidden="true" />
                          <span className="sr-only">Sin foto</span>
                        </span>
                      )}
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col gap-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <Link
                            href={`/plantas/${item.id}`}
                            onClick={closeCart}
                            className="line-clamp-2 rounded text-sm font-semibold text-brand-ink hover:underline focus-ring"
                          >
                            {item.name}
                          </Link>
                          <p className="mt-0.5 text-xs text-brand-dark/60">
                            {formatPrice(item.price)} c/u
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          aria-label={`Eliminar ${item.name} del carrito`}
                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-brand-dark/50 transition hover:bg-red-50 hover:text-red-700 focus-ring"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center rounded-full bg-white ring-1 ring-brand-olive/15">
                          <button
                            type="button"
                            onClick={() => setQuantity(item.id, item.quantity - 1)}
                            disabled={item.quantity <= 1}
                            aria-label={`Quitar una unidad de ${item.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-brand-dark transition hover:bg-brand-sand disabled:cursor-not-allowed disabled:opacity-40 focus-ring"
                          >
                            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <span
                            className="min-w-[2rem] text-center text-sm font-semibold tabular-nums"
                            aria-live="polite"
                          >
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => setQuantity(item.id, item.quantity + 1)}
                            disabled={item.quantity >= max}
                            aria-label={`Añadir una unidad de ${item.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-brand-dark transition hover:bg-brand-sand disabled:cursor-not-allowed disabled:opacity-40 focus-ring"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-semibold text-brand-brown">
                            {formatPrice(item.price * item.quantity)}
                          </p>
                          {item.quantity >= max && (
                            <p className="text-[10px] uppercase tracking-wide text-brand-dark/45">
                              Máx. {max}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>

            <footer className="border-t border-brand-olive/10 bg-white/70 p-5">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-sm font-medium text-brand-dark/70">Total</span>
                <span
                  className="font-display text-3xl font-semibold text-brand-brown"
                  aria-live="polite"
                >
                  {formatPrice(totalPrice)}
                </span>
              </div>
              <p className="mt-1 text-xs text-brand-dark/55">
                El envío y la disponibilidad se confirman por WhatsApp.
              </p>
              <Link href="/checkout" onClick={closeCart} className="btn-primary mt-4 w-full">
                Finalizar compra <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <button
                type="button"
                onClick={clearCart}
                className="mt-2 w-full rounded py-1 text-xs font-medium text-brand-dark/50 underline hover:text-brand-dark focus-ring"
              >
                Vaciar carrito
              </button>
            </footer>
          </>
        )}
      </div>
    </div>
  )
}
