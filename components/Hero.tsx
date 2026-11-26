// components/Hero.tsx
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Leaf, MessageCircle, Sprout, Truck } from 'lucide-react'
import type { Plant } from '@/lib/types'
import { currentPrice, formatPrice, whatsappNumber } from '@/lib/utils'

export default function Hero({ featured }: { featured?: Plant }) {
  const wa = `https://wa.me/${whatsappNumber()}`

  return (
    <section className="relative overflow-hidden">
      <div
        className="pointer-events-none absolute -left-32 -top-32 h-80 w-80 rounded-full bg-brand-sage/30 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-24 top-20 h-96 w-96 rounded-full bg-brand-wood/35 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 pb-16 pt-12 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:pb-24 lg:pt-20">
        <div className="animate-fade-up">
          <p className="eyebrow inline-flex items-center gap-2">
            <Leaf className="h-3.5 w-3.5" aria-hidden="true" /> Vivero boutique · Ecuador
          </p>

          <h1 className="mt-4 font-display text-5xl font-semibold leading-[0.98] text-brand-ink sm:text-6xl lg:text-7xl">
            Un pedacito de <span className="italic text-brand-olive">naturaleza</span> en tu hogar.
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-brand-dark/70 sm:text-lg">
            Palmas, monsteras y plantas de interior cuidadosamente seleccionadas para llenar tus
            espacios de vida, frescura y armonía.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="#catalogo" className="btn-primary px-6 py-3.5">
              Explorar catálogo <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary px-6 py-3.5"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" /> Pedir por WhatsApp
            </a>
          </div>

          <dl className="mt-10 grid grid-cols-3 gap-4 border-t border-brand-olive/15 pt-6">
            <div>
              <dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-brown/65">
                Envíos
              </dt>
              <dd className="mt-1 text-sm font-medium text-brand-ink">A todo Ecuador</dd>
            </div>
            <div>
              <dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-brown/65">
                Atención
              </dt>
              <dd className="mt-1 text-sm font-medium text-brand-ink">Personalizada</dd>
            </div>
            <div>
              <dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-brown/65">
                Calidad
              </dt>
              <dd className="mt-1 text-sm font-medium text-brand-ink">Plantas cuidadosamente seleccionadas</dd>
            </div>
          </dl>
        </div>

        <div className="relative mx-auto w-full max-w-md lg:max-w-none">
          <div
            className="absolute -inset-3 rotate-3 rounded-[2.5rem] bg-brand-sage/25"
            aria-hidden="true"
          />
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-brand-sand shadow-[0_35px_80px_-40px_rgba(37,42,31,0.65)] ring-1 ring-brand-olive/10">
            {featured?.image_urls[0] ? (
              <Image
                src={featured.image_urls[0]}
                alt={featured.name}
                fill
                priority
                sizes="(min-width: 1024px) 45vw, 90vw"
                className="object-cover"
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-4 bg-gradient-to-br from-brand-sage/30 via-brand-cream to-brand-wood/40 text-brand-olive">
                <Sprout className="h-20 w-20" aria-hidden="true" />
                <p className="font-display text-2xl">Naturaleza en casa</p>
              </div>
            )}

            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-brand-ink/85 via-brand-ink/35 to-transparent p-5 pt-16">
              <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-brand-cream/70">
                Destacada de la semana
              </p>
              <div className="mt-1 flex items-end justify-between gap-3">
                <p className="font-display text-2xl font-semibold text-brand-cream">
                  {featured?.name ?? 'Plantas de interior'}
                </p>
                {featured && (
                  <p className="shrink-0 text-sm font-semibold text-brand-cream">
                    {formatPrice(currentPrice(featured))}
                  </p>
                )}
              </div>
              {featured && (
                <Link
                  href={`/plantas/${featured.id}`}
                  className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-brand-cream underline decoration-brand-sage/60 underline-offset-4 hover:text-white"
                >
                  Ver ficha <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              )}
            </div>
          </div>

          <div className="absolute -bottom-5 -left-5 hidden items-center gap-2 rounded-2xl bg-white px-4 py-3 shadow-lg ring-1 ring-brand-olive/10 sm:flex">
            <Truck className="h-5 w-5 text-brand-olive" aria-hidden="true" />
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-brand-brown/60">
                Envío seguro
              </p>
              <p className="text-xs font-medium text-brand-ink">Tramaco y terminal</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
