// app/checkout/page.tsx
import type { Metadata } from 'next'
import CheckoutForm from '@/components/checkout/CheckoutForm'
import SiteFooter from '@/components/SiteFooter'
import SiteHeader from '@/components/SiteHeader'

export const metadata: Metadata = {
  title: 'Finalizar pedido | El Jardín de la China',
  description: 'Completa tus datos y confirma tu pedido por WhatsApp.',
  robots: { index: false },
}

export default function CheckoutPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 pb-16 pt-10 sm:px-6 sm:pt-14">
        <div className="mb-8 max-w-2xl">
          <p className="eyebrow">Último paso</p>
          <h1 className="mt-3 font-display text-4xl font-semibold leading-tight text-brand-ink sm:text-5xl">
            Completa tu pedido
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-brand-dark/65 sm:text-base">
            Déjanos tus datos y te contactaremos por WhatsApp para coordinar el pago y la
            entrega. Tu pedido queda registrado con un número único.
          </p>
        </div>
        <CheckoutForm />
      </main>
      <SiteFooter />
    </>
  )
}
