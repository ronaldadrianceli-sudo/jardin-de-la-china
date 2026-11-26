// components/SiteFooter.tsx
import Link from 'next/link'
import { MessageCircle } from 'lucide-react'
import SiteLogo from '@/components/SiteLogo'
import { getSiteSettings } from '@/lib/data'
import { whatsappNumber } from '@/lib/utils'

// Lucide 1.x no incluye iconos de marca: SVG propio.
function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.75" fill="currentColor" />
    </svg>
  )
}

export default async function SiteFooter() {
  const { logo_url } = await getSiteSettings()
  const instagram = process.env.NEXT_PUBLIC_INSTAGRAM_URL
  const wa = `https://wa.me/${whatsappNumber()}`

  return (
    <footer id="contacto" className="mt-20 bg-brand-ink text-brand-cream">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.25fr_0.75fr_0.9fr]">
        <div>
          <div className="flex items-center gap-3">
            <SiteLogo logoUrl={logo_url} size="sm" />
            <div>
              <p className="font-display text-2xl font-semibold">El Jardín de la China</p>
              <p className="text-[10px] uppercase tracking-[0.24em] text-brand-sage">
                Vivero boutique
              </p>
            </div>
          </div>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-brand-cream/65">
            Palmas y plantas de interior seleccionadas con cariño para transformar tu casa en un
            espacio más natural, cálido y vivo.
          </p>
        </div>

        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-brand-sage">
            Explora
          </p>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link href="/#catalogo" className="text-brand-cream/70 transition hover:text-white">
                Catálogo
              </Link>
            </li>
            <li>
              <Link href="/checkout" className="text-brand-cream/70 transition hover:text-white">
                Finalizar compra
              </Link>
            </li>
            <li>
              <Link href="/#contacto" className="text-brand-cream/70 transition hover:text-white">
                Contacto
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-brand-sage">
            Hablemos
          </p>
          <div className="mt-4 flex flex-col gap-2">
            <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-primary w-full">
              <MessageCircle className="h-4 w-4" aria-hidden="true" /> Escríbenos por WhatsApp
            </a>
            {instagram ? (
              <a
                href={instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/15 px-4 py-2.5 text-sm font-semibold text-brand-cream/80 transition hover:border-white/30 hover:text-white focus-ring"
              >
                <InstagramIcon className="h-4 w-4" /> Instagram
              </a>
            ) : null}
          </div>
          <p className="mt-4 text-xs leading-relaxed text-brand-cream/45">
            Envíos a todo Ecuador por Tramaco o terminal terrestre.
          </p>
        </div>
      </div>

      <div className="border-t border-white/10 px-4 py-5 text-center text-xs text-brand-cream/45">
        © {new Date().getFullYear()} El Jardín de la China. Todos los derechos reservados.
      </div>
    </footer>
  )
}
