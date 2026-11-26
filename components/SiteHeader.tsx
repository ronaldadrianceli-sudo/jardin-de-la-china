// components/SiteHeader.tsx
import Link from 'next/link'
import CartButton from '@/components/cart/CartButton'
import SiteLogo from '@/components/SiteLogo'
import { getSiteSettings } from '@/lib/data'

export default async function SiteHeader() {
  const { logo_url } = await getSiteSettings()

  return (
    <header className="sticky top-0 z-40 border-b border-brand-olive/10 bg-brand-cream/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link href="/" className="flex min-w-0 items-center gap-3 rounded-2xl focus-ring">
          <SiteLogo logoUrl={logo_url} size="sm" priority />
          <span className="flex min-w-0 flex-col leading-tight">
            <span className="truncate font-display text-xl font-semibold text-brand-ink sm:text-2xl">
              El Jardín de la China
            </span>
            <span className="hidden text-[10px] uppercase tracking-[0.24em] text-brand-brown/70 sm:block">
              Vivero · Palmas &amp; interior
            </span>
          </span>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-2" aria-label="Navegación principal">
          <Link
            href="/#catalogo"
            className="hidden rounded-full px-4 py-2 text-sm font-medium text-brand-dark/75 transition hover:bg-brand-sand hover:text-brand-ink focus-ring sm:inline-flex"
          >
            Catálogo
          </Link>
          <Link
            href="/#contacto"
            className="hidden rounded-full px-4 py-2 text-sm font-medium text-brand-dark/75 transition hover:bg-brand-sand hover:text-brand-ink focus-ring lg:inline-flex"
          >
            Contacto
          </Link>
          <CartButton />
        </nav>
      </div>
    </header>
  )
}
