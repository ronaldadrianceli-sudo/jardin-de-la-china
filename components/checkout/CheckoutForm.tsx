// components/checkout/CheckoutForm.tsx
'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  Bus,
  Check,
  MessageCircle,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from 'lucide-react'
import Spinner from '@/components/Spinner'
import { CART_STORAGE_KEY, useCart } from '@/components/cart/CartProvider'
import { createOrder } from '@/lib/actions/orders'
import { DELIVERY_LABELS, ECUADOR_PROVINCES } from '@/lib/constants'
import type { OrderLine } from '@/lib/types'
import {
  formatOrderPrice,
  formatPrice,
  orderNumber,
  whatsappNumber,
} from '@/lib/utils'
import { checkoutSchema, type CheckoutInput } from '@/lib/validation'

type OrderResult = {
  orderId: number
  total: number
  items: OrderLine[]
}

/** Mensaje de WhatsApp con el formato final solicitado. */
function buildWhatsAppMessage(values: CheckoutInput, order: OrderResult): string {
  const shipping = [
    `*Provincia:* ${values.provincia}`,
    `*Ciudad:* ${values.ciudad}`,
    `*Método:* ${DELIVERY_LABELS[values.tipo_envio]}`,
  ]
  if (values.tipo_envio === 'tramaco') {
    shipping.push(`*Dirección:* ${values.direccion.trim()}`)
  }

  return [
    `*NUEVO PEDIDO #${orderNumber(order.orderId)} - JARDÍN DE LA CHINA*`,
    '',
    '*DATOS DEL CLIENTE*',
    `*Nombre:* ${values.nombres.trim()}`,
    `*Cédula:* ${values.cedula.trim()}`,
    `*Celular:* ${values.celular.trim()}`,
    '',
    '*DATOS DE ENVÍO*',
    ...shipping,
    '',
    '*RESUMEN DEL PEDIDO*',
    ...order.items.map(
      (item) => `- ${item.quantity} x ${item.name} - ${formatOrderPrice(item.lineTotal)}`
    ),
    '',
    `*TOTAL A PAGAR:* ${formatOrderPrice(order.total)}`,
  ].join('\n')
}

export default function CheckoutForm() {
  const { items, totalPrice, hydrated, clearCart, openCart } = useCart()
  const [serverError, setServerError] = useState<string | null>(null)
  const [result, setResult] = useState<{ number: string; url: string } | null>(null)

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutInput>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      nombres: '',
      cedula: '',
      celular: '',
      provincia: '',
      ciudad: '',
      tipo_envio: 'tramaco',
      direccion: '',
    },
  })

  const tipoEnvio = watch('tipo_envio')

  async function onSubmit(values: CheckoutInput) {
    setServerError(null)

    if (items.length === 0) {
      setServerError('Tu carrito está vacío. Añade una planta antes de continuar.')
      return
    }

    const phone = whatsappNumber()
    if (!phone) {
      setServerError(
        'El número de WhatsApp no está configurado. Escríbenos directamente mientras lo solucionamos.'
      )
      return
    }

    let res: Awaited<ReturnType<typeof createOrder>>
    try {
      res = await createOrder({
        items: items.map((item) => ({ id: item.id, quantity: item.quantity })),
      })
    } catch {
      setServerError('No pudimos conectar con el servidor. Revisa tu conexión e intenta de nuevo.')
      return
    }

    if (!res.ok) {
      setServerError(res.error)
      return
    }

    const message = buildWhatsAppMessage(values, res)
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`

    setResult({ number: orderNumber(res.orderId), url })
    clearCart()
    try {
      window.localStorage.removeItem(CART_STORAGE_KEY)
    } catch {
      // Sin localStorage el carrito igual quedó vacío en memoria.
    }

    // Deja que React aplique el carrito vacío antes de salir a WhatsApp.
    await new Promise((resolve) => setTimeout(resolve, 120))
    window.location.href = url
  }

  if (result) {
    return (
      <div className="mx-auto max-w-lg rounded-[2rem] bg-white p-8 text-center shadow-[0_30px_70px_-45px_rgba(37,42,31,0.5)] ring-1 ring-brand-olive/10 sm:p-10">
        <p className="text-4xl" aria-hidden="true">🌿</p>
        <h2 className="mt-3 font-display text-3xl font-semibold text-brand-ink">
          ¡Pedido #{result.number} registrado!
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-brand-dark/65">
          Te estamos redirigiendo a WhatsApp con el resumen de tu pedido. Si la ventana no se
          abre automáticamente, usa el botón.
        </p>
        <a
          href={result.url}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary mt-6 w-full"
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" /> Abrir WhatsApp
        </a>
        <Link href="/#catalogo" className="mt-4 inline-block text-sm text-brand-brown underline">
          Volver al catálogo
        </Link>
      </div>
    )
  }

  if (!hydrated) {
    return (
      <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]" aria-busy="true">
        <div className="h-96 animate-pulse rounded-[1.75rem] bg-white/70 ring-1 ring-brand-olive/10" />
        <div className="h-72 animate-pulse rounded-[1.75rem] bg-white/70 ring-1 ring-brand-olive/10" />
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-lg rounded-[2rem] bg-white p-10 text-center shadow-[0_30px_70px_-45px_rgba(37,42,31,0.5)] ring-1 ring-brand-olive/10">
        <ShoppingBag className="mx-auto h-12 w-12 text-brand-brown/40" aria-hidden="true" />
        <h2 className="mt-4 font-display text-3xl font-semibold text-brand-ink">
          Tu carrito está vacío
        </h2>
        <p className="mt-2 text-sm text-brand-dark/65">
          Explora el catálogo y añade tus plantas favoritas para continuar.
        </p>
        <Link href="/#catalogo" className="btn-primary mt-6">
          Explorar catálogo
        </Link>
      </div>
    )
  }

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1.15fr_0.85fr]">
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="rounded-[1.75rem] bg-white p-6 shadow-[0_30px_70px_-50px_rgba(37,42,31,0.5)] ring-1 ring-brand-olive/10 sm:p-8"
        noValidate
      >
        <section>
          <h2 className="font-display text-2xl font-semibold text-brand-ink">Datos del cliente</h2>
          <p className="mt-1 text-xs text-brand-dark/55">
            Los usamos únicamente para coordinar tu entrega.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="nombres" className="mb-1.5 block text-sm font-medium text-brand-dark">
                Nombres completos
              </label>
              <input
                id="nombres"
                type="text"
                autoComplete="name"
                className="input"
                aria-invalid={!!errors.nombres}
                {...register('nombres')}
              />
              {errors.nombres && (
                <p role="alert" className="mt-1 text-sm text-red-700">{errors.nombres.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="cedula" className="mb-1.5 block text-sm font-medium text-brand-dark">
                Cédula
              </label>
              <input
                id="cedula"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                maxLength={10}
                className="input"
                aria-invalid={!!errors.cedula}
                {...register('cedula')}
              />
              {errors.cedula && (
                <p role="alert" className="mt-1 text-sm text-red-700">{errors.cedula.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="celular" className="mb-1.5 block text-sm font-medium text-brand-dark">
                Celular
              </label>
              <input
                id="celular"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="09XXXXXXXX"
                className="input"
                aria-invalid={!!errors.celular}
                {...register('celular')}
              />
              {errors.celular && (
                <p role="alert" className="mt-1 text-sm text-red-700">{errors.celular.message}</p>
              )}
            </div>
          </div>
        </section>

        <section className="mt-8 border-t border-brand-olive/10 pt-8">
          <h2 className="font-display text-2xl font-semibold text-brand-ink">Datos de envío</h2>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="provincia" className="mb-1.5 block text-sm font-medium text-brand-dark">
                Provincia
              </label>
              <select
                id="provincia"
                className="input"
                aria-invalid={!!errors.provincia}
                {...register('provincia')}
              >
                <option value="">Selecciona una provincia…</option>
                {ECUADOR_PROVINCES.map((province) => (
                  <option key={province} value={province}>{province}</option>
                ))}
              </select>
              {errors.provincia && (
                <p role="alert" className="mt-1 text-sm text-red-700">{errors.provincia.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="ciudad" className="mb-1.5 block text-sm font-medium text-brand-dark">
                Ciudad
              </label>
              <input
                id="ciudad"
                type="text"
                autoComplete="address-level2"
                className="input"
                aria-invalid={!!errors.ciudad}
                {...register('ciudad')}
              />
              {errors.ciudad && (
                <p role="alert" className="mt-1 text-sm text-red-700">{errors.ciudad.message}</p>
              )}
            </div>
          </div>

          <fieldset className="mt-5">
            <legend className="mb-2 text-sm font-medium text-brand-dark">Tipo de envío</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              <label
                className={`relative flex cursor-pointer flex-col gap-1 rounded-2xl border p-4 transition ${
                  tipoEnvio === 'tramaco'
                    ? 'border-brand-olive bg-brand-sage/15 ring-1 ring-brand-olive'
                    : 'border-brand-olive/15 bg-white hover:border-brand-olive/40'
                }`}
              >
                <input type="radio" value="tramaco" className="sr-only" {...register('tipo_envio')} />
                <span className="flex items-center gap-2 text-sm font-semibold text-brand-ink">
                  <Truck className="h-4 w-4 text-brand-olive" aria-hidden="true" /> Tramaco
                </span>
                <span className="text-xs text-brand-dark/55">Entrega a domicilio</span>
                {tipoEnvio === 'tramaco' && (
                  <Check className="absolute right-3 top-3 h-4 w-4 text-brand-olive" aria-hidden="true" />
                )}
              </label>

              <label
                className={`relative flex cursor-pointer flex-col gap-1 rounded-2xl border p-4 transition ${
                  tipoEnvio === 'terminal'
                    ? 'border-brand-olive bg-brand-sage/15 ring-1 ring-brand-olive'
                    : 'border-brand-olive/15 bg-white hover:border-brand-olive/40'
                }`}
              >
                <input type="radio" value="terminal" className="sr-only" {...register('tipo_envio')} />
                <span className="flex items-center gap-2 text-sm font-semibold text-brand-ink">
                  <Bus className="h-4 w-4 text-brand-olive" aria-hidden="true" /> Terminal Terrestre
                </span>
                <span className="text-xs text-brand-dark/55">Retiro en terminal</span>
                {tipoEnvio === 'terminal' && (
                  <Check className="absolute right-3 top-3 h-4 w-4 text-brand-olive" aria-hidden="true" />
                )}
              </label>
            </div>
            {errors.tipo_envio && (
              <p role="alert" className="mt-1 text-sm text-red-700">{errors.tipo_envio.message}</p>
            )}
          </fieldset>

          {tipoEnvio === 'tramaco' && (
            <div className="mt-5">
              <label htmlFor="direccion" className="mb-1.5 block text-sm font-medium text-brand-dark">
                Dirección de entrega
              </label>
              <input
                id="direccion"
                type="text"
                autoComplete="street-address"
                placeholder="Calle, número, sector y referencia"
                className="input"
                aria-invalid={!!errors.direccion}
                {...register('direccion')}
              />
              {errors.direccion && (
                <p role="alert" className="mt-1 text-sm text-red-700">{errors.direccion.message}</p>
              )}
            </div>
          )}
        </section>

        {serverError && (
          <div
            role="alert"
            className="mt-6 rounded-2xl bg-red-50 p-4 text-sm text-red-800 ring-1 ring-red-200"
          >
            <p>{serverError}</p>
            <button
              type="button"
              onClick={openCart}
              className="mt-2 font-semibold underline hover:text-red-900"
            >
              Revisar carrito
            </button>
          </div>
        )}

        <button type="submit" disabled={isSubmitting} className="btn-primary mt-6 w-full py-4">
          {isSubmitting ? <Spinner /> : <MessageCircle className="h-4 w-4" aria-hidden="true" />}
          {isSubmitting ? 'Registrando pedido…' : 'Confirmar pedido por WhatsApp'}
        </button>
        <p className="mt-3 text-center text-xs text-brand-dark/50">
          Al confirmar se registra tu pedido y se abre WhatsApp con el resumen.
        </p>
      </form>

      <aside className="rounded-[1.75rem] bg-brand-ink p-6 text-brand-cream shadow-[0_30px_70px_-45px_rgba(37,42,31,0.8)] lg:sticky lg:top-28">
        <h2 className="font-display text-2xl font-semibold">Resumen del pedido</h2>

        <ul className="mt-4 divide-y divide-white/10">
          {items.map((item) => (
            <li key={item.id} className="flex gap-3 py-3">
              <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-xl bg-white/10">
                {item.image && (
                  <Image src={item.image} alt="" fill sizes="56px" className="object-cover" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="line-clamp-2 text-sm font-medium">{item.name}</p>
                <p className="mt-0.5 text-xs text-brand-cream/55">
                  {item.quantity} × {formatPrice(item.price)}
                </p>
              </div>
              <p className="text-sm font-semibold">{formatPrice(item.price * item.quantity)}</p>
            </li>
          ))}
        </ul>

        <div className="mt-4 flex items-baseline justify-between border-t border-white/15 pt-4">
          <span className="text-sm text-brand-cream/65">Total</span>
          <span className="font-display text-3xl font-semibold">{formatPrice(totalPrice)}</span>
        </div>

        <div className="mt-6 flex items-start gap-2 rounded-2xl bg-white/10 p-3 text-xs leading-relaxed text-brand-cream/65">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-sage" aria-hidden="true" />
          Tu pedido se registra de forma segura y se confirma por WhatsApp.
        </div>

        <Link
          href="/#catalogo"
          className="mt-4 inline-block text-xs font-medium text-brand-cream/60 underline hover:text-brand-cream"
        >
          Seguir comprando
        </Link>
      </aside>
    </div>
  )
}
